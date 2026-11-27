import assert from 'node:assert/strict';
import test from 'node:test';
import { createPocState, POC_LIMITS } from '../poc-state.mjs';
import { createWebAuthnHandler } from '../worker.mjs';
import { runSignatureBenchmark } from '../worker-ecdsa-benchmark.mjs';

test('challenge is scoped to ceremony, expires, and can be consumed once', async () => {
  let now = 1000;
  const state = createPocState({ now: () => now });
  const challenge = `synthetic-challenge-${'a'.repeat(32)}`;
  await state.issueChallenge('registration', challenge);
  assert.equal(await state.consumeChallenge('authentication', challenge), null);
  assert.equal((await state.consumeChallenge('registration', challenge))?.challenge, challenge);
  assert.equal(await state.consumeChallenge('registration', challenge), null);

  const expired = `synthetic-expired-${'b'.repeat(32)}`;
  await state.issueChallenge('registration', expired);
  now += POC_LIMITS.challengeTtlMs;
  assert.equal(await state.consumeChallenge('registration', expired), null);
});

test('a newer successful sign-in replaces the only active session', async () => {
  const state = createPocState();
  const first = await state.issueSession();
  assert.equal(await state.validateSession(first), true);
  const second = await state.issueSession();
  assert.notEqual(second, first);
  assert.equal(await state.validateSession(first), false);
  assert.equal(await state.validateSession(second), true);
  await state.revokeSession();
  assert.equal(await state.validateSession(second), false);
});

test('passkey enrollment invitations are random, expire, and can be consumed only once', async () => {
  let now = 1_000;
  const state = createPocState({ now: () => now });
  const invite = await state.createEnrollmentInvite();
  assert.match(invite.token, /^[A-Za-z0-9_-]{43}$/u);
  assert.equal(invite.expiresAt, now + POC_LIMITS.enrollmentInviteTtlMs);
  assert.equal(await state.validateEnrollmentInvite(invite.token), true);

  const credential = { id: 'synthetic-credential', publicKey: new Uint8Array([1, 2, 3]), counter: 0 };
  assert.equal(await state.acceptEnrollmentInvite(invite.token, credential), true);
  assert.equal(await state.validateEnrollmentInvite(invite.token), false);
  assert.equal(await state.acceptEnrollmentInvite(invite.token, credential), false);
  assert.equal((await state.getCredential()).id, credential.id);
  assert.equal(await state.createEnrollmentInvite(), null);

  const expiredState = createPocState({ now: () => now });
  const expiredInvite = await expiredState.createEnrollmentInvite();
  now += POC_LIMITS.enrollmentInviteTtlMs;
  assert.equal(await expiredState.validateEnrollmentInvite(expiredInvite.token), false);
  assert.equal(await expiredState.acceptEnrollmentInvite(expiredInvite.token, credential), false);
});

test('a synthetic account can add distinct passkeys only with an explicitly reusable enrollment invite', async () => {
  const state = createPocState();
  const first = { id: 'AQID', publicKey: new Uint8Array([1, 2]), counter: 0, transports: ['internal'] };
  const second = { id: 'BAUG', publicKey: new Uint8Array([3, 4]), counter: 7, transports: ['usb'] };
  const firstInvite = await state.createEnrollmentInvite();
  assert.equal(await state.acceptEnrollmentInvite(firstInvite.token, first), true);
  assert.equal(await state.createEnrollmentInvite(), null);

  const backupInvite = await state.createEnrollmentInvite({ allowExistingCredentials: true });
  assert.ok(backupInvite);
  assert.equal(await state.validateEnrollmentInvite(backupInvite.token), true);
  assert.equal(await state.acceptEnrollmentInvite(backupInvite.token, first), false);
  assert.equal(await state.validateEnrollmentInvite(backupInvite.token), true);
  assert.equal(await state.acceptEnrollmentInvite(backupInvite.token, second), true);
  assert.deepEqual((await state.getCredentials()).map(({ id }) => id), ['AQID', 'BAUG']);

  assert.equal(await state.updateCredentialCounter('BAUG', 7, 8), true);
  assert.deepEqual((await state.getCredentials()).map(({ id, counter }) => [id, counter]), [
    ['AQID', 0],
    ['BAUG', 8],
  ]);
  await assert.rejects(
    state.createEnrollmentInvite({ allowExistingCredentials: 'true' }),
    TypeError,
  );
});

test('recovery revokes every old passkey and session before issuing a one-time enrollment invite', async () => {
  const emptyState = createPocState();
  assert.equal(await emptyState.createEnrollmentInvite({ recovery: true }), null);
  const state = createPocState();
  const first = { id: 'AQID', publicKey: new Uint8Array([1, 2]), counter: 0 };
  const backup = { id: 'BAUG', publicKey: new Uint8Array([3, 4]), counter: 0 };
  const enrollment = await state.createEnrollmentInvite();
  assert.equal(await state.acceptEnrollmentInvite(enrollment.token, first), true);
  const backupInvite = await state.createEnrollmentInvite({ allowExistingCredentials: true });
  assert.equal(await state.acceptEnrollmentInvite(backupInvite.token, backup), true);

  const activeSession = await state.issueSession();
  const challenge = `synthetic-recovery-challenge-${'c'.repeat(32)}`;
  await state.issueChallenge('authentication', challenge);
  let recoveryInvite = await state.createEnrollmentInvite({ recovery: true });

  assert.ok(recoveryInvite);
  assert.deepEqual(await state.getCredentials(), []);
  assert.equal(await state.validateSession(activeSession), false);
  assert.equal(await state.consumeChallenge('authentication', challenge), null);
  assert.equal(await state.validateEnrollmentInvite(recoveryInvite.token), true);
  assert.equal(await state.createEnrollmentInvite(), null);
  await state.revokeEnrollmentInvite();
  assert.equal(await state.validateEnrollmentInvite(recoveryInvite.token), false);
  recoveryInvite = await state.createEnrollmentInvite({ recovery: true });
  assert.ok(recoveryInvite);
  const worker = createWebAuthnHandler(state);
  const unavailable = await worker(new Request('http://worker.local/api/webauthn/authenticate/options', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://localhost:5178' },
    body: '{}',
  }));
  assert.equal(unavailable.status, 409);
  assert.deepEqual(await unavailable.json(), { ok: false, error: 'credential_not_registered' });

  const replacement = { id: 'CQgH', publicKey: new Uint8Array([5, 6]), counter: 0 };
  assert.equal(await state.acceptEnrollmentInvite(recoveryInvite.token, replacement), true);
  assert.deepEqual((await state.getCredentials()).map(({ id }) => id), ['CQgH']);
  assert.equal(await state.validateEnrollmentInvite(recoveryInvite.token), false);
  assert.ok(await state.issueSession());
});

test('five failed authentications are limited and locking revokes the session', async () => {
  const state = createPocState();
  const token = await state.issueSession();
  for (let attempt = 0; attempt < POC_LIMITS.authenticationFailureLimit; attempt += 1) {
    assert.equal(await state.canAuthenticate(), true);
    assert.equal(await state.beginAuthenticationAttempt(), true);
  }
  assert.equal(await state.canAuthenticate(), false);
  await state.lockAccount();
  assert.equal(await state.canAuthenticate(), false);
  assert.equal(await state.validateSession(token), false);
  assert.equal(await state.issueSession(), null);
});

test('Worker endpoints bind ceremonies to the local origin and consume invalid challenges once', async () => {
  const origin = 'http://localhost:5178';
  const state = createPocState();
  const invite = await state.createEnrollmentInvite();
  const worker = createWebAuthnHandler(state);
  const post = (path, body, requestOrigin = origin) => new Request(`http://worker.local${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: requestOrigin },
    body: JSON.stringify(body),
  });

  const optionsResponse = await worker(post('/api/webauthn/register/options', { enrollmentToken: invite.token }));
  assert.equal(optionsResponse.status, 200);
  const options = await optionsResponse.json();
  assert.equal(options.options.rp.id, 'localhost');
  assert.equal(options.options.authenticatorSelection.userVerification, 'required');
  assert.equal(options.options.challenge, options.challenge);

  const invalidResponse = {
    id: 'synthetic-invalid-credential',
    rawId: 'synthetic-invalid-credential',
    type: 'public-key',
    response: { clientDataJSON: '', attestationObject: '' },
  };
  const verifyBody = { enrollmentToken: invite.token, challenge: options.challenge, response: invalidResponse };
  const wrongOrigin = await worker(post('/api/webauthn/register/verify', verifyBody, 'http://attacker.invalid'));
  assert.equal(wrongOrigin.status, 403);

  const rejected = await worker(post('/api/webauthn/register/verify', verifyBody));
  assert.equal(rejected.status, 400);
  assert.deepEqual(await rejected.json(), { ok: false, error: 'registration_rejected' });

  const replay = await worker(post('/api/webauthn/register/verify', verifyBody));
  assert.equal(replay.status, 400);
  assert.deepEqual(await replay.json(), { ok: false, error: 'challenge_invalid_or_used' });

  const login = await worker(post('/api/webauthn/authenticate/options', {}));
  assert.equal(login.status, 409);
});

test('Worker offers all registered passkeys and rejects an unknown credential ID', async () => {
  const state = createPocState();
  assert.equal(await state.setCredential({ id: 'AQID', publicKey: new Uint8Array([1]), counter: 0, transports: ['internal'] }), true);
  assert.equal(await state.setCredential({ id: 'BAUG', publicKey: new Uint8Array([2]), counter: 4, transports: ['usb'] }), true);
  const invite = await state.createEnrollmentInvite({ allowExistingCredentials: true });
  const worker = createWebAuthnHandler(state);
  const origin = 'http://localhost:5178';
  const post = (path, body) => new Request(`http://worker.local${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify(body),
  });

  const registration = await worker(post('/api/webauthn/register/options', { enrollmentToken: invite.token }));
  assert.equal(registration.status, 200);
  const registrationOptions = await registration.json();
  assert.deepEqual(registrationOptions.options.excludeCredentials.map(({ id }) => id), ['AQID', 'BAUG']);

  const authentication = await worker(post('/api/webauthn/authenticate/options', {}));
  assert.equal(authentication.status, 200);
  const authenticationOptions = await authentication.json();
  assert.deepEqual(authenticationOptions.options.allowCredentials.map(({ id }) => id), ['AQID', 'BAUG']);

  const unknown = await worker(post('/api/webauthn/authenticate/verify', {
    challenge: authenticationOptions.challenge,
    response: { id: 'unknown', rawId: 'unknown' },
  }));
  assert.equal(unknown.status, 401);
  assert.deepEqual(await unknown.json(), { ok: false, error: 'authentication_rejected' });
});

test('synthetic passkey signature accepts only the original challenge and signature', async () => {
  assert.deepEqual(await runSignatureBenchmark(), {
    valid_signature: 'accepted',
    altered_challenge: 'rejected',
    altered_signature: 'rejected',
  });
});
