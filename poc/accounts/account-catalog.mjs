// In-memory P3 domain POC. It is not an authorization boundary or production backend.
import { syntheticAccounts, syntheticCompanies } from './synthetic-fixture.mjs';

function copy(value) {
  return value == null ? value : structuredClone(value);
}

function requiredText(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

export function canonicalSyntheticUsername(value) {
  if (!requiredText(value)) return null;
  const normalized = value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[Đđ]/g, 'd')
    .toLowerCase();
  return /^[a-z0-9-]+$/.test(normalized) ? normalized : null;
}

function safeCorrelationId(value) {
  return requiredText(value) && /^[A-Za-z0-9._:-]{1,128}$/.test(value);
}

export function createSyntheticAccountCatalog({
  accounts = syntheticAccounts,
  companies = syntheticCompanies,
  now = () => Date.now(),
} = {}) {
  const companiesById = new Map(companies.map((company) => [company.companyId, copy(company)]));
  const accountsById = new Map();
  const usernames = new Set();

  for (const account of accounts) {
    const usernameKey = canonicalSyntheticUsername(account.username);
    if (
      !requiredText(account.accountId) ||
      !usernameKey ||
      usernameKey !== account.username ||
      accountsById.has(account.accountId) ||
      usernames.has(usernameKey) ||
      !['synthetic-player', 'synthetic-admin'].includes(account.role) ||
      !['pending', 'active', 'locked'].includes(account.status) ||
      (account.companyId !== null && !companiesById.has(account.companyId))
    ) {
      throw new TypeError('Invalid synthetic account fixture');
    }
    accountsById.set(account.accountId, copy(account));
    usernames.add(usernameKey);
  }

  const auditEvents = [];
  let nextAccountNumber = 1;
  let nextAuditNumber = 1;

  function writeAudit({ actorAccountId, targetAccountId = null, action, result, errorCode, correlationId }) {
    const auditNumber = nextAuditNumber++;
    const event = {
      eventId: `synthetic-audit-${auditNumber}`,
      eventName: 'admin_action',
      actorAccountId: accountsById.has(actorAccountId) ? actorAccountId : null,
      targetAccountId: accountsById.has(targetAccountId) ? targetAccountId : null,
      action,
      result,
      occurredAt: new Date(now()).toISOString(),
      correlationId: safeCorrelationId(correlationId) ? correlationId : `synthetic-correlation-${auditNumber}`,
    };
    if (errorCode) event.errorCode = errorCode;
    auditEvents.push(event);
    return copy(event);
  }

  function authorize(actorAccountId) {
    const actor = accountsById.get(actorAccountId);
    return actor?.role === 'synthetic-admin' && actor.status === 'active';
  }

  function reject(action, actorAccountId, targetAccountId, errorCode, correlationId) {
    writeAudit({ actorAccountId, targetAccountId, action, result: 'rejected', errorCode, correlationId });
    return { ok: false, error: errorCode };
  }

  function createPlayer({ actorAccountId, username, companyId = null, correlationId } = {}) {
    const action = 'account_create';
    if (!authorize(actorAccountId)) return reject(action, actorAccountId, null, 'admin_required', correlationId);
    const usernameKey = canonicalSyntheticUsername(username);
    if (!usernameKey) return reject(action, actorAccountId, null, 'invalid_username', correlationId);
    if (usernames.has(usernameKey)) return reject(action, actorAccountId, null, 'username_taken', correlationId);
    if (companyId !== null && !companiesById.has(companyId)) {
      return reject(action, actorAccountId, null, 'company_not_found', correlationId);
    }

    let accountId;
    do {
      accountId = `synthetic-account-created-${nextAccountNumber++}`;
    } while (accountsById.has(accountId));

    const account = {
      accountId,
      username: usernameKey,
      companyId,
      role: 'synthetic-player',
      status: 'pending',
    };
    accountsById.set(accountId, account);
    usernames.add(usernameKey);
    writeAudit({ actorAccountId, targetAccountId: accountId, action, result: 'accepted', correlationId });
    return { ok: true, account: copy(account) };
  }

  function lockAccount({ actorAccountId, targetAccountId, correlationId } = {}) {
    const action = 'account_lock';
    if (!authorize(actorAccountId)) return reject(action, actorAccountId, targetAccountId, 'admin_required', correlationId);
    const account = accountsById.get(targetAccountId);
    if (!account) return reject(action, actorAccountId, targetAccountId, 'account_not_found', correlationId);
    if (account.status === 'locked') return reject(action, actorAccountId, targetAccountId, 'account_already_locked', correlationId);

    account.status = 'locked';
    writeAudit({ actorAccountId, targetAccountId, action, result: 'accepted', correlationId });
    return { ok: true, account: copy(account) };
  }

  function changeCompany({ actorAccountId, targetAccountId, companyId, correlationId } = {}) {
    const action = 'company_change';
    if (!authorize(actorAccountId)) return reject(action, actorAccountId, targetAccountId, 'admin_required', correlationId);
    const account = accountsById.get(targetAccountId);
    if (!account) return reject(action, actorAccountId, targetAccountId, 'account_not_found', correlationId);
    if (!companiesById.has(companyId)) return reject(action, actorAccountId, targetAccountId, 'company_not_found', correlationId);
    if (account.companyId === companyId) {
      writeAudit({ actorAccountId, targetAccountId, action, result: 'no_change', correlationId });
      return { ok: true, account: copy(account), changed: false };
    }

    account.companyId = companyId;
    writeAudit({ actorAccountId, targetAccountId, action, result: 'accepted', correlationId });
    return { ok: true, account: copy(account), changed: true };
  }

  return Object.freeze({
    listAccounts() { return Array.from(accountsById.values(), copy); },
    getAccount(accountId) { return copy(accountsById.get(accountId) ?? null); },
    listCompanies() { return Array.from(companiesById.values(), copy); },
    listAuditEvents() { return copy(auditEvents); },
    createPlayer,
    lockAccount,
    changeCompany,
  });
}
