import assert from 'node:assert/strict';
import net from 'node:net';

const base = process.env.ONLINE_URL || 'http://127.0.0.1:8796';
const root = await fetch(`${base}/`);
assert.equal(root.status, 200);
assert.match(root.headers.get('content-type') || '', /text\/html/);
assert.match(await root.text(), /TTTemple/);

const health = await fetch(`${base}/api/health`);
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { ok: true, service: 'tttemple-multiplayer' });

const unknownApi = await fetch(`${base}/api/not-a-route`);
assert.equal(unknownApi.status, 404);

const plainRoomRequest = await fetch(`${base}/api/room`);
assert.equal(plainRoomRequest.status, 426);

const url = new URL(base);
async function websocketResponse(origin) {
  return new Promise((resolve, reject) => {
  const socket = net.connect(Number(url.port || 80), url.hostname);
  let data = '';
  const timer = setTimeout(() => { socket.destroy(); reject(new Error('WebSocket origin check timed out')); }, 5000);
  socket.once('connect', () => {
    const headers = [
    'GET /api/room HTTP/1.1',
    `Host: ${url.host}`,
    'Connection: Upgrade',
    'Upgrade: websocket',
    'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
    'Sec-WebSocket-Version: 13',
    ...(origin === undefined ? [] : [`Origin: ${origin}`]),
    '',
    ''];
    socket.write(headers.join('\r\n'));
  });
  socket.on('data', chunk => {
    data += chunk.toString('utf8');
    if (data.includes('\r\n\r\n')) {
      clearTimeout(timer);
      socket.destroy();
      resolve(data.split('\r\n', 1)[0]);
    }
  });
  socket.once('error', error => { clearTimeout(timer); reject(error); });
});
}

const sameOriginResponse = await websocketResponse(base);
assert.match(sameOriginResponse, /^HTTP\/1\.1 101/);
const crossOriginResponse = await websocketResponse('https://untrusted.example');
assert.match(crossOriginResponse, /^HTTP\/1\.1 403/);
const missingOriginResponse = await websocketResponse(undefined);
assert.match(missingOriginResponse, /^HTTP\/1\.1 403/);

console.log(JSON.stringify({ assets: 'ok', health: 'ok', unknown_api: '404', non_websocket: '426', same_origin_websocket: '101', cross_origin_websocket: '403', missing_origin_websocket: '403' }));
