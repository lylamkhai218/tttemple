// Local-only Worker entrypoint. Do not deploy this synthetic authentication POC.
import { DurableObject } from 'cloudflare:workers';
import { createPocState } from './poc-state.mjs';
import { hasJsonContentType, readBoundedJson } from './request-json.mjs';
import { createWebAuthnHandler } from './worker.mjs';
import { resolveWebAuthnConfig } from './webauthn-config.mjs';

const SMOKE_ADMIN_CODE = 'local-demo-only';
const SYNTHETIC_SMOKE_CREDENTIAL = Object.freeze({
  id: 'synthetic-smoke-credential',
  publicKey: new Uint8Array([7, 11, 23, 31]),
  counter: 9,
  transports: ['internal'],
  deviceType: 'singleDevice',
  backedUp: false,
});
const SYNTHETIC_BACKUP_SMOKE_CREDENTIAL = Object.freeze({
  id: 'synthetic-backup-smoke-credential',
  publicKey: new Uint8Array([13, 17, 29, 37]),
  counter: 2,
  transports: ['usb'],
  deviceType: 'singleDevice',
  backedUp: false,
});
const SYNTHETIC_RECOVERY_SMOKE_CREDENTIAL = Object.freeze({
  id: 'synthetic-recovery-smoke-credential',
  publicKey: new Uint8Array([19, 23, 31, 41]),
  counter: 1,
  transports: ['internal'],
  deviceType: 'singleDevice',
  backedUp: false,
});

function matchesSmokeCredential(credential, expected) {
  return Boolean(credential
    && credential.id === expected.id
    && credential.counter === expected.counter
    && credential.deviceType === expected.deviceType
    && credential.backedUp === expected.backedUp
    && credential.publicKey instanceof Uint8Array
    && credential.publicKey.length === expected.publicKey.length
    && credential.publicKey.every((byte, index) => byte === expected.publicKey[index]));
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

export class SyntheticAuthAccount extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.state = createPocState({ storage: ctx.storage });
    this.config = resolveWebAuthnConfig({ rpId: env.RP_ID, rpOrigin: env.RP_ORIGIN });
    this.handleRequest = createWebAuthnHandler(this.state, this.config);
  }

  fetch(request) {
    return this.handleRequest(request);
  }

  issueSessionForSmoke() { return this.state.issueSession(); }
  issueEnrollmentInviteForSmoke() { return this.state.createEnrollmentInvite(); }
  issueBackupEnrollmentInviteForSmoke() {
    return this.state.createEnrollmentInvite({ allowExistingCredentials: true });
  }
  issueRecoveryEnrollmentInviteForSmoke() {
    return this.state.createEnrollmentInvite({ recovery: true });
  }
  acceptSyntheticCredentialForSmoke(token) {
    return this.state.acceptEnrollmentInvite(token, SYNTHETIC_SMOKE_CREDENTIAL);
  }
  acceptSyntheticBackupCredentialForSmoke(token) {
    return this.state.acceptEnrollmentInvite(token, SYNTHETIC_BACKUP_SMOKE_CREDENTIAL);
  }
  acceptSyntheticRecoveryCredentialForSmoke(token) {
    return this.state.acceptEnrollmentInvite(token, SYNTHETIC_RECOVERY_SMOKE_CREDENTIAL);
  }
  async hasPersistedSyntheticCredentialForSmoke() {
    const credentials = await this.state.getCredentials();
    return credentials.length >= 1
      && matchesSmokeCredential(credentials.find(({ id }) => id === SYNTHETIC_SMOKE_CREDENTIAL.id), SYNTHETIC_SMOKE_CREDENTIAL);
  }
  async hasPersistedSyntheticCredentialsForSmoke() {
    const credentials = await this.state.getCredentials();
    return credentials.length === 2
      && matchesSmokeCredential(credentials.find(({ id }) => id === SYNTHETIC_SMOKE_CREDENTIAL.id), SYNTHETIC_SMOKE_CREDENTIAL)
      && matchesSmokeCredential(credentials.find(({ id }) => id === SYNTHETIC_BACKUP_SMOKE_CREDENTIAL.id), SYNTHETIC_BACKUP_SMOKE_CREDENTIAL);
  }
  async hasPersistedSyntheticRecoveryCredentialForSmoke() {
    const credentials = await this.state.getCredentials();
    return credentials.length === 1
      && matchesSmokeCredential(credentials[0], SYNTHETIC_RECOVERY_SMOKE_CREDENTIAL);
  }
  validateSessionForSmoke(token) { return this.state.validateSession(token); }
  revokeSessionForSmoke() { return this.state.revokeSession(); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const config = resolveWebAuthnConfig({ rpId: env.RP_ID, rpOrigin: env.RP_ORIGIN });
    const smokeAccountId = env.SMOKE_MODE === '1' ? url.searchParams.get('smoke_account') : null;
    const accountIdForRequest = env.SMOKE_ACCOUNT_ID || smokeAccountId || 'synthetic-user';
    if (url.pathname.startsWith('/__smoke/')) {
      if (env.SMOKE_MODE !== '1' || request.method !== 'POST' || request.headers.get('origin') !== config.rpOrigin) {
        return new Response('Not found', { status: 404 });
      }
      if (!hasJsonContentType(request)) {
        return json({ ok: false, error: 'invalid_request' }, 400);
      }
      const body = await readBoundedJson(request, { maxBytes: 1024 });
      if (!body) return json({ ok: false, error: 'invalid_request' }, 400);
      if (!body || body.adminCode !== SMOKE_ADMIN_CODE) return json({ ok: false, error: 'admin_rejected' }, 403);

      const id = env.SYNTHETIC_AUTH.idFromName(accountIdForRequest);
      const stub = env.SYNTHETIC_AUTH.get(id);
      if (url.pathname === '/__smoke/enrollment/accept-synthetic-credential') {
        const accepted = await stub.acceptSyntheticCredentialForSmoke(body.enrollmentToken);
        return json({ ok: true, accepted });
      }
      if (url.pathname === '/__smoke/credential/check-synthetic-persistence') {
        const persisted = body.recovery === true
          ? await stub.hasPersistedSyntheticRecoveryCredentialForSmoke()
          : body.backup === true
            ? await stub.hasPersistedSyntheticCredentialsForSmoke()
            : await stub.hasPersistedSyntheticCredentialForSmoke();
        return json({ ok: true, persisted });
      }
      if (url.pathname === '/__smoke/enrollment/issue') {
        const invite = await stub.issueEnrollmentInviteForSmoke();
        if (!invite) return json({ ok: false, error: 'enrollment_unavailable', accountId: accountIdForRequest }, 409);
        return json({ ok: true, enrollmentToken: invite.token, expiresAt: invite.expiresAt });
      }
      if (url.pathname === '/__smoke/enrollment/issue-backup') {
        const invite = await stub.issueBackupEnrollmentInviteForSmoke();
        if (!invite) return json({ ok: false, error: 'enrollment_unavailable', accountId: accountIdForRequest }, 409);
        return json({ ok: true, enrollmentToken: invite.token, expiresAt: invite.expiresAt });
      }
      if (url.pathname === '/__smoke/enrollment/accept-synthetic-backup-credential') {
        const accepted = await stub.acceptSyntheticBackupCredentialForSmoke(body.enrollmentToken);
        return json({ ok: true, accepted });
      }
      if (url.pathname === '/__smoke/enrollment/issue-recovery') {
        const invite = await stub.issueRecoveryEnrollmentInviteForSmoke();
        if (!invite) return json({ ok: false, error: 'recovery_unavailable', accountId: accountIdForRequest }, 409);
        return json({ ok: true, enrollmentToken: invite.token, expiresAt: invite.expiresAt });
      }
      if (url.pathname === '/__smoke/enrollment/accept-synthetic-recovery-credential') {
        const accepted = await stub.acceptSyntheticRecoveryCredentialForSmoke(body.enrollmentToken);
        return json({ ok: true, accepted });
      }
      if (url.pathname === '/__smoke/session/issue') {
        return json({ ok: true, token: await stub.issueSessionForSmoke() });
      }
      if (url.pathname === '/__smoke/session/validate') {
        return json({ ok: true, valid: await stub.validateSessionForSmoke(body.token) });
      }
      if (url.pathname === '/__smoke/session/revoke') {
        await stub.revokeSessionForSmoke();
        return json({ ok: true });
      }
      return new Response('Not found', { status: 404 });
    }

    const id = env.SYNTHETIC_AUTH.idFromName(accountIdForRequest);
    return env.SYNTHETIC_AUTH.get(id).fetch(request);
  },
};
