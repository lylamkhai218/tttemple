import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const configPath = 'poc/auth/webauthn/wrangler.local.jsonc';
const origin = 'http://localhost:5178';
const port = 8788;
const baseUrl = `http://127.0.0.1:${port}`;
const smokeAccountId = `smoke-${randomUUID()}`;
const secondSmokeAccountId = `smoke-${randomUUID()}`;
const persistPath = await mkdtemp(join(tmpdir(), 'tttemple-auth-do-smoke-'));
const wranglerLogPath = join(persistPath, 'wrangler-logs');
await mkdir(wranglerLogPath, { recursive: true });
const tempRoot = resolve(tmpdir());

function pnpmCommand(args) {
  const globalPnpmScript = process.env.APPDATA
    ? join(process.env.APPDATA, 'npm', 'node_modules', 'pnpm', 'bin', 'pnpm.mjs')
    : null;
  if (process.platform === 'win32' && globalPnpmScript && existsSync(globalPnpmScript)) {
    return { command: process.execPath, args: [globalPnpmScript, ...args], shell: false };
  }
  return { command: 'pnpm', args, shell: process.platform === 'win32' };
}

function startWorker() {
  const args = [
    'exec', 'wrangler', 'dev', '--config', configPath,
    '--ip', '127.0.0.1', '--port', String(port), '--local',
    '--persist-to', persistPath, '--log-level', 'error',
    '--show-interactive-dev-session=false',
    '--inspector-port', '0',
  ];
  const command = pnpmCommand(args);
  const worker = spawn(command.command, command.args, {
    cwd: repoRoot,
    env: { ...process.env, WRANGLER_LOG_PATH: wranglerLogPath },
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: command.shell,
  });
  worker.diagnostics = [];
  worker.stdout.on('data', (chunk) => worker.diagnostics.push(String(chunk)));
  worker.stderr.on('data', (chunk) => worker.diagnostics.push(String(chunk)));
  worker.once('error', (error) => { worker.spawnError = error; });
  return worker;
}

async function stopWorker(worker) {
  if (process.platform === 'win32' && worker.pid) {
    try {
      execFileSync('taskkill', ['/PID', String(worker.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    } catch {
      // The shell may already have exited; still wait for its exit event below.
    }
  } else if (worker.exitCode === null && worker.signalCode === null) {
    worker.kill('SIGTERM');
  }
  if (worker.exitCode !== null || worker.signalCode !== null) return;
  await new Promise((resolve) => {
    const timer = setTimeout(() => worker.kill('SIGKILL'), 5000);
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    worker.once('exit', done);
    worker.once('error', done);
  });
}

async function removePersistentState() {
  const target = resolve(persistPath);
  if (dirname(target) !== tempRoot || !basename(target).startsWith('tttemple-auth-do-smoke-')) {
    throw new Error('Refusing to remove an unexpected Durable Object test directory');
  }
  let lastError;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      await rm(target, { recursive: true, force: true });
      return;
    } catch (error) {
      lastError = error;
      if (!['EBUSY', 'EPERM'].includes(error?.code)) throw error;
      await delay(150);
    }
  }
  throw lastError;
}

async function waitForWorker(worker) {
  let lastError;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (worker.spawnError) throw worker.spawnError;
    if (worker.exitCode !== null) {
      throw new Error(`Wrangler exited before ready (${worker.exitCode}):\n${worker.diagnostics.join('')}`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/state`);
      if (response.ok) return;
      lastError = new Error(`Unexpected ready response: ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await delay(250);
  }
  throw new Error(`Wrangler did not become ready: ${lastError}`);
}

async function post(path, body, accountId = smokeAccountId) {
  const accountPath = `${path}${path.includes('?') ? '&' : '?'}smoke_account=${encodeURIComponent(accountId)}`;
  return fetch(`${baseUrl}${accountPath}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify(body),
  });
}

async function smoke(path, body = {}, accountId = smokeAccountId) {
  const response = await post(path, { adminCode: 'local-demo-only', ...body }, accountId);
  const result = await response.json();
  assert.equal(response.status, 200, `${path} returned ${response.status}: ${JSON.stringify(result)}`);
  return result;
}

async function accountState(accountId) {
  const response = await fetch(`${baseUrl}/api/state?smoke_account=${encodeURIComponent(accountId)}`);
  assert.equal(response.status, 200);
  return response.json();
}

let worker = startWorker();
try {
  await waitForWorker(worker);
  const secondInvite = await smoke('/__smoke/enrollment/issue', {}, secondSmokeAccountId);
  const secondOptionsResponse = await post('/api/webauthn/register/options', {
    enrollmentToken: secondInvite.enrollmentToken,
  }, secondSmokeAccountId);
  assert.equal(secondOptionsResponse.status, 200);
  assert.equal((await smoke('/__smoke/enrollment/accept-synthetic-credential', {
    enrollmentToken: secondInvite.enrollmentToken,
  }, secondSmokeAccountId)).accepted, true);
  const secondAccountSession = await smoke('/__smoke/session/issue', {}, secondSmokeAccountId);
  assert.equal((await accountState(secondSmokeAccountId)).credentialCount, 1);
  assert.equal((await accountState(smokeAccountId)).credentialCount, 0);

  const invite = await smoke('/__smoke/enrollment/issue');
  assert.match(invite.enrollmentToken, /^[A-Za-z0-9_-]{43}$/u);
  const optionsResponse = await post('/api/webauthn/register/options', { enrollmentToken: invite.enrollmentToken });
  assert.equal(optionsResponse.status, 200);
  const options = await optionsResponse.json();

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);

  const invalidCredential = {
    id: 'synthetic-invalid-credential',
    rawId: 'synthetic-invalid-credential',
    type: 'public-key',
    response: { clientDataJSON: '', attestationObject: '' },
  };
  const verifyBody = {
    enrollmentToken: invite.enrollmentToken,
    challenge: options.challenge,
    response: invalidCredential,
  };
  const rejected = await post('/api/webauthn/register/verify', verifyBody);
  assert.equal(rejected.status, 400);
  assert.equal((await rejected.json()).error, 'registration_rejected');

  const replay = await post('/api/webauthn/register/verify', verifyBody);
  assert.equal(replay.status, 400);
  assert.equal((await replay.json()).error, 'challenge_invalid_or_used');

  const syntheticCredential = await smoke('/__smoke/enrollment/accept-synthetic-credential', {
    enrollmentToken: invite.enrollmentToken,
  });
  assert.equal(syntheticCredential.accepted, true);

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  assert.equal((await smoke('/__smoke/credential/check-synthetic-persistence')).persisted, true);

  const backupInvite = await smoke('/__smoke/enrollment/issue-backup');
  const backupOptionsResponse = await post('/api/webauthn/register/options', {
    enrollmentToken: backupInvite.enrollmentToken,
  });
  assert.equal(backupOptionsResponse.status, 200);
  const backupOptions = await backupOptionsResponse.json();
  assert.deepEqual(backupOptions.options.excludeCredentials.map(({ id }) => id), ['synthetic-smoke-credential']);
  assert.equal((await smoke('/__smoke/enrollment/accept-synthetic-backup-credential', {
    enrollmentToken: backupInvite.enrollmentToken,
  })).accepted, true);

  const authenticationOptionsResponse = await post('/api/webauthn/authenticate/options', {});
  assert.equal(authenticationOptionsResponse.status, 200);
  const authenticationOptions = await authenticationOptionsResponse.json();
  assert.deepEqual(authenticationOptions.options.allowCredentials.map(({ id }) => id), [
    'synthetic-smoke-credential',
    'synthetic-backup-smoke-credential',
  ]);

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  assert.equal((await smoke('/__smoke/credential/check-synthetic-persistence', { backup: true })).persisted, true);
  assert.equal((await fetch(`${baseUrl}/api/state?smoke_account=${encodeURIComponent(smokeAccountId)}`).then((response) => response.json())).credentialCount, 2);

  const sessionBeforeRecovery = await smoke('/__smoke/session/issue');
  const recoveryInvite = await smoke('/__smoke/enrollment/issue-recovery');
  assert.equal((await smoke('/__smoke/session/validate', { token: sessionBeforeRecovery.token })).valid, false);
  assert.equal((await fetch(`${baseUrl}/api/state?smoke_account=${encodeURIComponent(smokeAccountId)}`).then((response) => response.json())).credentialCount, 0);
  const unavailableDuringRecovery = await post('/api/webauthn/authenticate/options', {});
  assert.equal(unavailableDuringRecovery.status, 409);
  assert.equal((await unavailableDuringRecovery.json()).error, 'credential_not_registered');

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  const recoveryOptionsResponse = await post('/api/webauthn/register/options', {
    enrollmentToken: recoveryInvite.enrollmentToken,
  });
  assert.equal(recoveryOptionsResponse.status, 200);
  const recoveryOptions = await recoveryOptionsResponse.json();
  assert.deepEqual(recoveryOptions.options.excludeCredentials, []);
  assert.equal((await smoke('/__smoke/enrollment/accept-synthetic-recovery-credential', {
    enrollmentToken: recoveryInvite.enrollmentToken,
  })).accepted, true);

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  assert.equal((await smoke('/__smoke/credential/check-synthetic-persistence', { recovery: true })).persisted, true);
  assert.equal((await fetch(`${baseUrl}/api/state?smoke_account=${encodeURIComponent(smokeAccountId)}`).then((response) => response.json())).credentialCount, 1);
  const recoveredAuthentication = await post('/api/webauthn/authenticate/options', {});
  assert.equal(recoveredAuthentication.status, 200);
  const recoveredOptions = await recoveredAuthentication.json();
  assert.deepEqual(recoveredOptions.options.allowCredentials.map(({ id }) => id), [
    'synthetic-recovery-smoke-credential',
  ]);

  const firstSession = await smoke('/__smoke/session/issue');
  const secondSession = await smoke('/__smoke/session/issue');
  assert.equal((await smoke('/__smoke/session/validate', { token: firstSession.token })).valid, false);
  assert.equal((await smoke('/__smoke/session/validate', { token: secondSession.token })).valid, true);

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  assert.equal((await smoke('/__smoke/session/validate', { token: secondSession.token })).valid, true);
  await smoke('/__smoke/session/revoke');

  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  assert.equal((await smoke('/__smoke/session/validate', { token: secondSession.token })).valid, false);

  const lock = await post('/api/synthetic-admin/lock', { adminCode: 'local-demo-only' });
  assert.equal(lock.status, 200);
  await stopWorker(worker);
  worker = startWorker();
  await waitForWorker(worker);
  const lockedState = await fetch(`${baseUrl}/api/state?smoke_account=${encodeURIComponent(smokeAccountId)}`).then((response) => response.json());
  assert.equal(lockedState.locked, true);
  const secondAccountState = await accountState(secondSmokeAccountId);
  assert.equal(secondAccountState.locked, false);
  assert.equal(secondAccountState.credentialCount, 1);
  assert.equal((await smoke('/__smoke/session/validate', { token: secondAccountSession.token }, secondSmokeAccountId)).valid, true);
  console.log('Durable Object local smoke passed: two synthetic accounts kept credentials, sessions, recovery and lock state isolated across restarts; challenge replay rejected; primary recovery replaced credentials and revoked sessions.');
} finally {
  await stopWorker(worker);
  await removePersistentState();
}
