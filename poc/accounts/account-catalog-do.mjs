// Local-only P3 catalog POC. It is not an authenticated admin service.
import { DurableObject } from 'cloudflare:workers';
import { canonicalSyntheticUsername } from './account-catalog.mjs';
import { syntheticAccounts, syntheticCompanies } from './synthetic-fixture.mjs';

function safeCorrelationId(value) {
  return typeof value === 'string'
    && value.length <= 128
    && /^[A-Za-z0-9._:-]+$/.test(value);
}

function accountFromRow(row) {
  return row ? {
    accountId: row.account_id,
    username: row.username,
    companyId: row.company_id,
    role: row.role,
    status: row.status,
  } : null;
}

function auditFromRow(row) {
  return {
    eventId: `synthetic-audit-${row.event_number}`,
    eventName: 'admin_action',
    actorAccountId: row.actor_account_id,
    targetAccountId: row.target_account_id,
    action: row.action,
    result: row.result,
    occurredAt: row.occurred_at,
    correlationId: row.correlation_id,
    ...(row.error_code ? { errorCode: row.error_code } : {}),
  };
}

export class SyntheticAccountCatalog extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(() => this.initialize());
  }

  initialize() {
    const sql = this.ctx.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS catalog_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS synthetic_companies (
        company_id TEXT PRIMARY KEY,
        label TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS synthetic_accounts (
        account_id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        company_id TEXT,
        role TEXT NOT NULL CHECK (role IN ('synthetic-player', 'synthetic-admin')),
        status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'locked')),
        FOREIGN KEY (company_id) REFERENCES synthetic_companies(company_id)
      );
      CREATE TABLE IF NOT EXISTS synthetic_audit_events (
        event_number INTEGER PRIMARY KEY AUTOINCREMENT,
        actor_account_id TEXT,
        target_account_id TEXT,
        action TEXT NOT NULL,
        result TEXT NOT NULL CHECK (result IN ('accepted', 'rejected', 'no_change')),
        occurred_at TEXT NOT NULL,
        correlation_id TEXT NOT NULL,
        error_code TEXT
      );
    `);

    const seeded = sql.exec("SELECT value FROM catalog_meta WHERE key = 'seeded'").toArray()[0]?.value;
    if (seeded === '1') return;

    for (const company of syntheticCompanies) {
      sql.exec('INSERT OR IGNORE INTO synthetic_companies (company_id, label) VALUES (?, ?)', company.companyId, company.label);
    }
    for (const account of syntheticAccounts) {
      sql.exec(
        'INSERT OR IGNORE INTO synthetic_accounts (account_id, username, company_id, role, status) VALUES (?, ?, ?, ?, ?)',
        account.accountId,
        account.username,
        account.companyId,
        account.role,
        account.status,
      );
    }
    sql.exec("INSERT OR IGNORE INTO catalog_meta (key, value) VALUES ('seeded', '1')");
  }

  getAccountRow(accountId) {
    if (typeof accountId !== 'string' || !accountId) return null;
    return this.ctx.storage.sql.exec(
      'SELECT account_id, username, company_id, role, status FROM synthetic_accounts WHERE account_id = ? LIMIT 1',
      accountId,
    ).toArray()[0] ?? null;
  }

  listAccounts() {
    return this.ctx.storage.sql.exec(
      'SELECT account_id, username, company_id, role, status FROM synthetic_accounts ORDER BY account_id',
    ).toArray().map(accountFromRow);
  }

  getAccount(accountId) {
    return accountFromRow(this.getAccountRow(accountId));
  }

  listCompanies() {
    return this.ctx.storage.sql.exec(
      'SELECT company_id, label FROM synthetic_companies ORDER BY company_id',
    ).toArray().map(row => ({ companyId: row.company_id, label: row.label }));
  }

  listAuditEvents() {
    return this.ctx.storage.sql.exec(
      'SELECT event_number, actor_account_id, target_account_id, action, result, occurred_at, correlation_id, error_code FROM synthetic_audit_events ORDER BY event_number',
    ).toArray().map(auditFromRow);
  }

  insertAudit({ actorAccountId, targetAccountId = null, action, result, errorCode, correlationId }) {
    const sql = this.ctx.storage.sql;
    const actor = this.getAccountRow(actorAccountId);
    const target = this.getAccountRow(targetAccountId);
    const nextNumber = Number(sql.exec('SELECT COALESCE(MAX(event_number), 0) + 1 AS number FROM synthetic_audit_events').toArray()[0].number);
    const safeId = safeCorrelationId(correlationId) ? correlationId : `synthetic-correlation-${nextNumber}`;
    const row = sql.exec(
      'INSERT INTO synthetic_audit_events (actor_account_id, target_account_id, action, result, occurred_at, correlation_id, error_code) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING event_number, actor_account_id, target_account_id, action, result, occurred_at, correlation_id, error_code',
      actor?.account_id ?? null,
      target?.account_id ?? null,
      action,
      result,
      new Date().toISOString(),
      safeId,
      errorCode ?? null,
    ).toArray()[0];
    return auditFromRow(row);
  }

  reject(action, actorAccountId, targetAccountId, errorCode, correlationId) {
    this.insertAudit({ actorAccountId, targetAccountId, action, result: 'rejected', errorCode, correlationId });
    return { ok: false, error: errorCode };
  }

  createPlayer({ actorAccountId, username, companyId = null, correlationId } = {}) {
    const action = 'account_create';
    const actor = this.getAccountRow(actorAccountId);
    if (actor?.role !== 'synthetic-admin' || actor.status !== 'active') {
      return this.reject(action, actorAccountId, null, 'admin_required', correlationId);
    }

    const usernameKey = canonicalSyntheticUsername(username);
    if (!usernameKey) return this.reject(action, actorAccountId, null, 'invalid_username', correlationId);
    if (this.ctx.storage.sql.exec('SELECT 1 FROM synthetic_accounts WHERE username = ? LIMIT 1', usernameKey).toArray().length) {
      return this.reject(action, actorAccountId, null, 'username_taken', correlationId);
    }
    if (companyId !== null && !this.ctx.storage.sql.exec(
      'SELECT 1 FROM synthetic_companies WHERE company_id = ? LIMIT 1', companyId,
    ).toArray().length) {
      return this.reject(action, actorAccountId, null, 'company_not_found', correlationId);
    }

    const nextNumber = Number(this.ctx.storage.sql.exec(
      "SELECT value FROM catalog_meta WHERE key = 'next_account'",
    ).toArray()[0]?.value ?? '1');
    const account = {
      accountId: `synthetic-account-created-${nextNumber}`,
      username: usernameKey,
      companyId,
      role: 'synthetic-player',
      status: 'pending',
    };
    this.ctx.storage.sql.exec(
      'INSERT INTO synthetic_accounts (account_id, username, company_id, role, status) VALUES (?, ?, ?, ?, ?)',
      account.accountId,
      account.username,
      account.companyId,
      account.role,
      account.status,
    );
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO catalog_meta (key, value) VALUES ('next_account', ?)", String(nextNumber + 1));
    this.insertAudit({ actorAccountId, targetAccountId: account.accountId, action, result: 'accepted', correlationId });
    return { ok: true, account };
  }

  lockAccount({ actorAccountId, targetAccountId, correlationId } = {}) {
    const action = 'account_lock';
    const actor = this.getAccountRow(actorAccountId);
    if (actor?.role !== 'synthetic-admin' || actor.status !== 'active') {
      return this.reject(action, actorAccountId, targetAccountId, 'admin_required', correlationId);
    }
    const account = this.getAccountRow(targetAccountId);
    if (!account) return this.reject(action, actorAccountId, targetAccountId, 'account_not_found', correlationId);
    if (account.status === 'locked') return this.reject(action, actorAccountId, targetAccountId, 'account_already_locked', correlationId);

    this.ctx.storage.sql.exec('UPDATE synthetic_accounts SET status = ? WHERE account_id = ?', 'locked', targetAccountId);
    this.insertAudit({ actorAccountId, targetAccountId, action, result: 'accepted', correlationId });
    return { ok: true, account: this.getAccount(targetAccountId) };
  }

  changeCompany({ actorAccountId, targetAccountId, companyId, correlationId } = {}) {
    const action = 'company_change';
    const actor = this.getAccountRow(actorAccountId);
    if (actor?.role !== 'synthetic-admin' || actor.status !== 'active') {
      return this.reject(action, actorAccountId, targetAccountId, 'admin_required', correlationId);
    }
    const account = this.getAccountRow(targetAccountId);
    if (!account) return this.reject(action, actorAccountId, targetAccountId, 'account_not_found', correlationId);
    if (!this.ctx.storage.sql.exec('SELECT 1 FROM synthetic_companies WHERE company_id = ? LIMIT 1', companyId).toArray().length) {
      return this.reject(action, actorAccountId, targetAccountId, 'company_not_found', correlationId);
    }
    if (account.company_id === companyId) {
      this.insertAudit({ actorAccountId, targetAccountId, action, result: 'no_change', correlationId });
      return { ok: true, account: accountFromRow(account), changed: false };
    }
    this.ctx.storage.sql.exec('UPDATE synthetic_accounts SET company_id = ? WHERE account_id = ?', companyId, targetAccountId);
    this.insertAudit({ actorAccountId, targetAccountId, action, result: 'accepted', correlationId });
    return { ok: true, account: this.getAccount(targetAccountId), changed: true };
  }
}
