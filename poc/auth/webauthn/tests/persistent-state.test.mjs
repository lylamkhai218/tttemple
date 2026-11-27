import assert from 'node:assert/strict';
import test from 'node:test';
import { createPocState, POC_LIMITS } from '../poc-state.mjs';

function createPersistentStorageFixture() {
  let values = new Map();
  let tail = Promise.resolve();
  const copy = (value) => value == null ? value : structuredClone(value);
  return {
    inspect() { return Array.from(values.values(), copy); },
    async get(key) { return copy(values.get(key)); },
    async put(key, value) { values.set(key, copy(value)); },
    async delete(key) { return values.delete(key); },
    transaction(callback) {
      const pending = tail.then(async () => {
        const draft = new Map(Array.from(values, ([key, value]) => [key, copy(value)]));
        const transaction = {
          async get(key) { return copy(draft.get(key)); },
          async put(key, value) { draft.set(key, copy(value)); },
          async delete(key) { return draft.delete(key); },
        };
        const result = await callback(transaction);
        values = draft;
        return result;
      });
      tail = pending.catch(() => undefined);
      return pending;
    },
  };
}

test('one-time enrollment token persists only as a hash and is atomically consumed with the credential', async () => {
  const storage = createPersistentStorageFixture();
  let state = createPocState({ storage });
  const invite = await state.createEnrollmentInvite();
  assert.equal(JSON.stringify(storage.inspect()).includes(invite.token), false);

  state = createPocState({ storage });
  assert.equal(await state.validateEnrollmentInvite(invite.token), true);
  const credential = { id: 'synthetic-persistent-credential', publicKey: new Uint8Array([4, 5, 6]), counter: 0 };
  const registrations = await Promise.all([
    state.acceptEnrollmentInvite(invite.token, credential),
    state.acceptEnrollmentInvite(invite.token, credential),
  ]);
  assert.equal(registrations.filter(Boolean).length, 1);
  assert.equal(await state.validateEnrollmentInvite(invite.token), false);
  assert.equal((await state.getCredential()).id, credential.id);
});

test('transactional storage preserves synthetic auth state across handler recreation', async () => {
  const storage = createPersistentStorageFixture();
  let state = createPocState({ storage });
  const challenge = `synthetic-durable-${'c'.repeat(32)}`;
  const userId = await state.getOrCreateUserId();
  await state.issueChallenge('registration', challenge);
  assert.equal(await state.setCredential({ id: 'synthetic-credential', counter: 4 }, { onlyIfAbsent: true }), true);
  assert.equal(await state.setCredential({ id: 'second-credential', counter: 0 }, { onlyIfAbsent: true }), false);
  assert.equal(await state.updateCredentialCounter('synthetic-credential', 4, 5), true);
  assert.equal(await state.updateCredentialCounter('synthetic-credential', 4, 6), false);
  const token = await state.issueSession();

  state = createPocState({ storage });
  assert.deepEqual(await state.getOrCreateUserId(), userId);
  assert.equal((await state.consumeChallenge('registration', challenge))?.challenge, challenge);
  assert.equal(await state.consumeChallenge('registration', challenge), null);
  assert.equal((await state.getCredential()).counter, 5);
  assert.equal(await state.validateSession(token), true);
  const attempts = await Promise.all(Array.from({ length: 5 }, () => state.beginAuthenticationAttempt()));
  assert.equal(attempts.filter(Boolean).length, 5);

  state = createPocState({ storage });
  assert.equal(await state.canAuthenticate(), false);
  assert.equal(await state.validateSession(token), true);
  await state.lockAccount();
  state = createPocState({ storage });
  assert.equal(await state.isLocked(), true);
  assert.equal(await state.validateSession(token), false);
  assert.equal(await state.issueSession(), null);
});

test('legacy single-passkey state migrates to the credential collection on its next write', async () => {
  const storage = createPersistentStorageFixture();
  await storage.put('synthetic-auth-state-v1', {
    version: 1,
    challenges: [],
    enrollmentInvite: null,
    credential: { id: 'AQID', publicKey: new Uint8Array([1, 2]), counter: 3, transports: ['internal'] },
    userId: new Uint8Array([9, 8, 7]),
    activeSession: null,
    locked: false,
    authWindowStartedAt: 0,
    authFailures: 0,
  });
  let state = createPocState({ storage });
  assert.deepEqual((await state.getCredentials()).map(({ id }) => id), ['AQID']);
  assert.equal(await state.updateCredentialCounter('AQID', 3, 4), true);

  state = createPocState({ storage });
  const migrated = await storage.get('synthetic-auth-state-v2');
  assert.equal(migrated.version, 2);
  assert.equal(migrated.credentials[0].counter, 4);
  assert.deepEqual(await storage.get('synthetic-auth-state-v1'), undefined);
});

test('concurrent challenge consumption succeeds once and session replacement is singular', async () => {
  const storage = createPersistentStorageFixture();
  const state = createPocState({ storage });
  const challenge = `synthetic-race-${'d'.repeat(32)}`;
  await state.issueChallenge('authentication', challenge);
  const results = await Promise.all([
    state.consumeChallenge('authentication', challenge),
    state.consumeChallenge('authentication', challenge),
  ]);
  assert.equal(results.filter(Boolean).length, 1);

  const [first, second] = await Promise.all([state.issueSession(), state.issueSession()]);
  assert.notEqual(first, second);
  assert.equal(Number(await state.validateSession(first)) + Number(await state.validateSession(second)), 1);
});

test('authentication attempt reservations enforce the limit under concurrency', async () => {
  let now = 1_000_000;
  const storage = createPersistentStorageFixture();
  const state = createPocState({ storage, now: () => now });
  const attempts = await Promise.all(Array.from({ length: 20 }, () => state.beginAuthenticationAttempt()));

  assert.equal(attempts.filter(Boolean).length, POC_LIMITS.authenticationFailureLimit);
  assert.equal(await state.canAuthenticate(), false);

  now += POC_LIMITS.authenticationWindowMs;
  assert.equal(await state.beginAuthenticationAttempt(), true);
});
