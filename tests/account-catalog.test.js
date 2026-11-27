import test from 'node:test';
import assert from 'node:assert/strict';
import { createSyntheticAccountCatalog } from '../poc/accounts/account-catalog.mjs';

const adminAccountId = 'synthetic-account-admin';

test('admin creates a pending player without a company and writes an accepted audit event', () => {
  const catalog = createSyntheticAccountCatalog({ now: () => Date.parse('2026-11-27T00:00:00.000Z') });

  const result = catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'synthetic-unaffiliated-player',
    correlationId: 'synthetic-request-1',
  });

  assert.equal(result.ok, true);
  assert.equal(result.account.companyId, null);
  assert.equal(result.account.role, 'synthetic-player');
  assert.equal(result.account.status, 'pending');
  assert.deepEqual(catalog.listAuditEvents().at(-1), {
    eventId: 'synthetic-audit-1',
    eventName: 'admin_action',
    actorAccountId: adminAccountId,
    targetAccountId: result.account.accountId,
    action: 'account_create',
    result: 'accepted',
    occurredAt: '2026-11-27T00:00:00.000Z',
    correlationId: 'synthetic-request-1',
  });
});

test('catalog rejects duplicate usernames and unknown non-null companies', () => {
  const catalog = createSyntheticAccountCatalog();

  assert.deepEqual(catalog.createPlayer({ actorAccountId: adminAccountId, username: 'synthetic-player-a' }), {
    ok: false,
    error: 'username_taken',
  });
  assert.deepEqual(catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'synthetic-new-player',
    companyId: 'unrecognized-company',
  }), {
    ok: false,
    error: 'company_not_found',
  });
  assert.equal(catalog.listAuditEvents().length, 2);
  assert.ok(catalog.listAuditEvents().every((event) => event.result === 'rejected'));
});

test('catalog canonicalizes approved Vietnamese username forms before duplicate checks', () => {
  const catalog = createSyntheticAccountCatalog();

  assert.deepEqual(catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'SYNTHETIC-PLAYER-Á',
  }), {
    ok: false,
    error: 'username_taken',
  });

  const created = catalog.createPlayer({ actorAccountId: adminAccountId, username: 'ĐỨC' });
  assert.equal(created.ok, true);
  assert.equal(created.account.username, 'duc');
});

test('catalog rejects username forms that cannot be represented by the approved scheme', () => {
  const catalog = createSyntheticAccountCatalog();

  assert.deepEqual(catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'name with spaces',
  }), {
    ok: false,
    error: 'invalid_username',
  });
});

test('non-admin cannot create an account without a company', () => {
  const catalog = createSyntheticAccountCatalog();

  const result = catalog.createPlayer({
    actorAccountId: 'synthetic-account-player-a',
    username: 'synthetic-untrusted-create',
    role: 'synthetic-admin',
    status: 'active',
  });

  assert.deepEqual(result, { ok: false, error: 'admin_required' });
  assert.equal(catalog.listAccounts().some((account) => account.username === 'synthetic-untrusted-create'), false);
  assert.equal(catalog.listAuditEvents()[0].result, 'rejected');
  assert.equal(catalog.listAuditEvents()[0].errorCode, 'admin_required');
});

test('catalog locks a player, rejects a repeated lock and audits both outcomes', () => {
  const catalog = createSyntheticAccountCatalog({ now: () => Date.parse('2026-11-27T00:00:00.000Z') });
  const targetAccountId = 'synthetic-account-player-a';

  const locked = catalog.lockAccount({
    actorAccountId: adminAccountId,
    targetAccountId,
    correlationId: 'lock-request-1',
  });
  const repeated = catalog.lockAccount({ actorAccountId: adminAccountId, targetAccountId });

  assert.equal(locked.ok, true);
  assert.equal(locked.account.status, 'locked');
  assert.deepEqual(repeated, { ok: false, error: 'account_already_locked' });
  assert.deepEqual(catalog.listAuditEvents(), [
    {
      eventId: 'synthetic-audit-1',
      eventName: 'admin_action',
      actorAccountId: adminAccountId,
      targetAccountId,
      action: 'account_lock',
      result: 'accepted',
      occurredAt: '2026-11-27T00:00:00.000Z',
      correlationId: 'lock-request-1',
    },
    {
      eventId: 'synthetic-audit-2',
      eventName: 'admin_action',
      actorAccountId: adminAccountId,
      targetAccountId,
      action: 'account_lock',
      result: 'rejected',
      occurredAt: '2026-11-27T00:00:00.000Z',
      correlationId: 'synthetic-correlation-2',
      errorCode: 'account_already_locked',
    },
  ]);
});

test('catalog audits company changes and records a no-op without changing the account', () => {
  const catalog = createSyntheticAccountCatalog();
  const targetAccountId = 'synthetic-account-player-a';
  const companyId = 'synthetic-company-b';

  const changed = catalog.changeCompany({
    actorAccountId: adminAccountId,
    targetAccountId,
    companyId,
    correlationId: 'company-change-1',
  });
  const unchanged = catalog.changeCompany({
    actorAccountId: adminAccountId,
    targetAccountId,
    companyId,
    correlationId: 'company-change-2',
  });

  assert.equal(changed.changed, true);
  assert.equal(changed.account.companyId, companyId);
  assert.equal(unchanged.changed, false);
  assert.equal(unchanged.account.companyId, companyId);
  assert.deepEqual(catalog.listAuditEvents().map(({ action, result, correlationId }) => ({ action, result, correlationId })), [
    { action: 'company_change', result: 'accepted', correlationId: 'company-change-1' },
    { action: 'company_change', result: 'no_change', correlationId: 'company-change-2' },
  ]);
});

test('audit correlation IDs are bounded and fall back to a synthetic server value', () => {
  const catalog = createSyntheticAccountCatalog();
  const invalidCharacterResult = catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'synthetic-correlation-check',
    correlationId: 'request-\nsecret',
  });
  const oversizedResult = catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'synthetic-correlation-length-check',
    correlationId: 'x'.repeat(129),
  });
  const boundaryResult = catalog.createPlayer({
    actorAccountId: adminAccountId,
    username: 'synthetic-correlation-boundary-check',
    correlationId: 'x'.repeat(128),
  });

  assert.equal(invalidCharacterResult.ok, true);
  assert.equal(oversizedResult.ok, true);
  assert.equal(boundaryResult.ok, true);
  const audits = catalog.listAuditEvents();
  assert.deepEqual(audits.map((audit) => audit.correlationId), [
    'synthetic-correlation-1',
    'synthetic-correlation-2',
    'x'.repeat(128),
  ]);
  assert.equal(JSON.stringify(audits[0]).includes('secret'), false);
  assert.equal(Object.hasOwn(audits[0], 'password'), false);
  assert.equal(Object.hasOwn(audits[0], 'token'), false);
  assert.equal(Object.hasOwn(audits[0], 'credential'), false);
});
