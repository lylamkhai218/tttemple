import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const configPath = 'poc/accounts/wrangler.local.jsonc';
const origin = 'http://127.0.0.1:8791';
const port = 8791;
const baseUrl = `http://127.0.0.1:${port}`;
const persistPath = await mkdtemp(join(tmpdir(), 'tttemple-account-do-smoke-'));
const wranglerLogPath = join(persistPath, 'wrangler-logs');
const tempRoot = resolve(tmpdir());
const adminHeaders = { origin, 'x-poc-admin': 'local-demo-only' };
await mkdir(wranglerLogPath, { recursive: true });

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
  const command = pnpmCommand([
    'exec', 'wrangler', 'dev', '--config', configPath,
    '--ip', '127.0.0.1', '--port', String(port), '--local',
    '--persist-to', persistPath, '--log-level', 'error',
    '--show-interactive-dev-session=false', '--inspector-port', '0',
  ]);
  const worker = spawn(command.command, command.args, {
    cwd: repoRoot,
    env: {
      ...process.env,
      WRANGLER_LOG_PATH: wranglerLogPath,
      XDG_CONFIG_HOME: join(persistPath, 'xdg-config'),
    },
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
  if (!worker) return;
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
  await new Promise((resolvePromise) => {
    const timer = setTimeout(() => worker.kill('SIGKILL'), 5000);
    const done = () => {
      clearTimeout(timer);
      resolvePromise();
    };
    worker.once('exit', done);
    worker.once('error', done);
  });
}

async function removePersistentState() {
  const target = resolve(persistPath);
  if (dirname(target) !== tempRoot || !basename(target).startsWith('tttemple-account-do-smoke-')) {
    throw new Error('Refusing to remove an unexpected Durable Object test directory');
  }
  let lastError;
  for (let attempt = 0; attempt < 50; attempt += 1) {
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
      const response = await fetch(`${baseUrl}/__smoke/catalog/state`, { headers: adminHeaders });
      if (response.ok) return response.json();
      lastError = new Error(`Unexpected ready response: ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await delay(250);
  }
  throw new Error(`Wrangler did not become ready: ${lastError}\n${worker.diagnostics.join('')}`);
}

async function getState(headers = adminHeaders) {
  return fetch(`${baseUrl}/__smoke/catalog/state`, { headers });
}

async function post(path, body, headers = adminHeaders, contentType = 'application/json') {
  return fetch(`${baseUrl}/__smoke/catalog/${path}`, {
    method: 'POST',
    headers: { ...headers, 'content-type': contentType },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function postStream(path, chunks) {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return fetch(`${baseUrl}/__smoke/catalog/${path}`, {
    method: 'POST',
    headers: { ...adminHeaders, 'content-type': 'application/json' },
    body,
    duplex: 'half',
  });
}

let worker = startWorker();
let smokeError;
try {
  const initial = await waitForWorker(worker);
  assert.equal(initial.accounts.length, 4);
  assert.deepEqual(initial.auditEvents, []);

  assert.equal((await getState({ ...adminHeaders, origin: 'https://not-local.example' })).status, 403);
  assert.equal((await getState({ origin })).status, 403);
  assert.equal((await post('create', {}, adminHeaders, 'application/jsonp')).status, 400);
  assert.equal((await post('create', 'x'.repeat(5000))).status, 400);
  assert.equal((await postStream('create', ['x'.repeat(5000)])).status, 400);

  const unauthorized = await post('create', {
    actorAccountId: 'synthetic-account-player-a',
    username: 'synthetic-forbidden-user',
  });
  assert.deepEqual(await unauthorized.json(), { ok: false, error: 'admin_required' });

  const concurrentResults = await Promise.all([
    post('create', {
      actorAccountId: 'synthetic-account-admin',
      username: 'SYNTHÉTIC-Concurrent',
      role: 'synthetic-admin',
      status: 'active',
    }),
    post('create', {
      actorAccountId: 'synthetic-account-admin',
      username: 'synthetic-concurrent',
    }),
  ]).then((responses) => Promise.all(responses.map((response) => response.json())));
  assert.equal(concurrentResults.filter((result) => result.ok).length, 1);
  assert.equal(concurrentResults.filter((result) => result.error === 'username_taken').length, 1);
  const created = concurrentResults.find((result) => result.ok).account;
  assert.equal(created.username, 'synthetic-concurrent');
  assert.equal(created.companyId, null);
  assert.equal(created.role, 'synthetic-player');
  assert.equal(created.status, 'pending');

  const companyChange = await post('company', {
    actorAccountId: 'synthetic-account-admin',
    targetAccountId: created.accountId,
    companyId: 'synthetic-company-b',
  }).then((response) => response.json());
  assert.equal(companyChange.ok, true);
  assert.equal(companyChange.changed, true);
  assert.equal(companyChange.account.companyId, 'synthetic-company-b');

  const lock = await post('lock', {
    actorAccountId: 'synthetic-account-admin',
    targetAccountId: created.accountId,
  }).then((response) => response.json());
  assert.equal(lock.ok, true);
  assert.equal(lock.account.status, 'locked');

  const beforeRestart = await getState().then((response) => response.json());
  assert.equal(beforeRestart.accounts.length, 5);
  assert.equal(beforeRestart.auditEvents.length, 5);
  assert(beforeRestart.auditEvents.some((event) => event.result === 'rejected' && event.errorCode === 'admin_required'));
  assert(beforeRestart.auditEvents.some((event) => event.result === 'rejected' && event.errorCode === 'username_taken'));
  assert(beforeRestart.auditEvents.some((event) => event.result === 'accepted' && event.action === 'account_create'));
  assert(beforeRestart.auditEvents.some((event) => event.actorAccountId === 'synthetic-account-player-a' && event.result === 'rejected'));
  assert(beforeRestart.auditEvents.filter((event) => event.action !== 'account_create' || event.result === 'accepted')
    .every((event) => event.actorAccountId === 'synthetic-account-admin'));
  assert.equal(JSON.stringify(beforeRestart).includes('local-demo-only'), false);

  await stopWorker(worker);
  worker = startWorker();
  const afterRestart = await waitForWorker(worker);
  assert.equal(afterRestart.accounts.length, 5);
  assert.equal(afterRestart.auditEvents.length, 5);
  assert.equal(afterRestart.accounts.find((account) => account.accountId === created.accountId).status, 'locked');
  assert.equal(afterRestart.accounts.find((account) => account.accountId === created.accountId).companyId, 'synthetic-company-b');
  assert.equal(afterRestart.auditEvents.at(-1).action, 'account_lock');

  console.log('Account catalog Durable Object local smoke passed: exact local Origin, smoke admin guard, bounded JSON, concurrent unique usernames, fixed synthetic role/status, audit records and SQLite state survived Wrangler restart.');
} catch (error) {
  smokeError = error;
  throw error;
} finally {
  await stopWorker(worker);
  try {
    await removePersistentState();
  } catch (cleanupError) {
    if (!smokeError) throw cleanupError;
    console.error(`Could not remove temporary smoke state: ${cleanupError.message}`);
  }
}
