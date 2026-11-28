import assert from 'node:assert/strict';
import WebSocket from 'ws';

const baseUrl = new URL(process.env.ONLINE_URL || 'http://127.0.0.1:8796');
const roomUrl = process.env.ROOM_URL || new URL('/api/room', baseUrl).href.replace(/^http/, 'ws');
const clients = [];
const recentMessages = [];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function connect() {
  const socket = new WebSocket(roomUrl, { headers: { Origin: baseUrl.origin } });
  const messages = [];
  const waiters = [];
  clients.push(socket);

  socket.on('message', payload => {
    const message = JSON.parse(payload.toString());
    recentMessages.push({ client: clients.indexOf(socket) + 1, type: message.type, message });
    const index = waiters.findIndex(waiter => waiter.predicate(message));
    if (index >= 0) waiters.splice(index, 1)[0].resolve(message);
    else messages.push(message);
  });

  const opened = new Promise((resolve, reject) => {
    socket.once('open', resolve);
    socket.once('error', reject);
  });
  socket.on('error', () => {});

  function next(predicate, label) {
    const index = messages.findIndex(predicate);
    if (index >= 0) return Promise.resolve(messages.splice(index, 1)[0]);
    return new Promise((resolve, reject) => {
      const waiter = {
        predicate,
        resolve: value => { clearTimeout(timer); resolve(value); },
      };
      const timer = setTimeout(() => {
        const waiterIndex = waiters.indexOf(waiter);
        if (waiterIndex >= 0) waiters.splice(waiterIndex, 1);
        reject(new Error(`Timed out waiting for ${label}; recent messages: ${JSON.stringify(recentMessages.slice(-12))}`));
      }, 8000);
      waiters.push(waiter);
    });
  }

  return { socket, opened, next };
}

async function move(client, observer, playerId, x, z) {
  await delay(250);
  client.socket.send(JSON.stringify({ type: 'move', x, z }));
  await observer.next(message => message.type === 'moved'
    && message.player.id === playerId
    && message.player.x === x
    && message.player.z === z, `movement to ${x},${z}`);
}

try {
  const a = connect();
  await a.opened;
  const welcomeA = await a.next(message => message.type === 'welcome', 'first welcome');
  assert.equal(welcomeA.doorOpen, false);
  assert.equal(welcomeA.self.kind, 'thay');

  const b = connect();
  await b.opened;
  const welcomeB = await b.next(message => message.type === 'welcome', 'second welcome');
  assert.notEqual(welcomeA.id, welcomeB.id);
  assert.ok(welcomeB.players.some(player => player.id === welcomeA.id));
  assert.notEqual(welcomeA.self.incenseSlot, welcomeB.self.incenseSlot);
  await a.next(message => message.type === 'joined' && message.player.id === welcomeB.id, 'joined player');

  b.socket.send(JSON.stringify({ type: 'profile', name: 'Người thử Online', kind: 'co' }));
  const profile = await a.next(message => message.type === 'profile' && message.player.id === welcomeB.id, 'profile broadcast');
  assert.equal(profile.player.name, 'Người thử Online');
  assert.equal(profile.player.kind, 'co');

  b.socket.send(JSON.stringify({ type: 'profile', name: 'Tên cập nhật quá sớm', kind: 'thay' }));
  const [kindOnlyUpdate, nameRateLimit] = await Promise.all([
    a.next(message => message.type === 'profile' && message.player.id === welcomeB.id && message.player.kind === 'thay', 'character-kind update after name rate limit'),
    b.next(message => message.type === 'profile_error' && message.reason === 'rate_limited', 'throttle rapid display-name update'),
  ]);
  assert.equal(kindOnlyUpdate.player.name, 'Người thử Online');
  assert.equal(kindOnlyUpdate.player.kind, 'thay');
  assert.equal(nameRateLimit.reason, 'rate_limited');

  b.socket.send(JSON.stringify({ type: 'chat', text: 'Smoke online' }));
  const chat = await a.next(message => message.type === 'chat' && message.sender === welcomeB.id, 'chat broadcast');
  assert.equal(chat.senderName, 'Người thử Online');
  assert.equal(chat.text, 'Smoke online');

  a.socket.send(JSON.stringify({ type: 'door', open: true }));
  await a.next(message => message.type === 'door_error' && message.reason === 'too_far', 'reject distant door request');

  let x = welcomeA.self.x;
  let z = welcomeA.self.z;
  while (z > -2.8) {
    z = Math.max(-2.8, z - 0.3);
    await move(a, b, welcomeA.id, x, z);
  }
  a.socket.send(JSON.stringify({ type: 'door', open: true }));
  const [openedA, openedB] = await Promise.all([
    a.next(message => message.type === 'door' && message.open, 'door open for sender'),
    b.next(message => message.type === 'door' && message.open, 'door open broadcast'),
  ]);
  assert.equal(openedA.open, true);
  assert.equal(openedB.open, true);

  let bx = welcomeB.self.x;
  let bz = welcomeB.self.z;
  while (bz > -2.6) {
    bz = Math.max(-2.6, bz - 0.75);
    await move(b, a, welcomeB.id, bx, bz);
  }
  while (bx > -1.5) {
    bx = Math.max(-1.5, bx - 0.75);
    await move(b, a, welcomeB.id, bx, bz);
  }
  while (bx < -1.5) {
    bx = Math.min(-1.5, bx + 0.75);
    await move(b, a, welcomeB.id, bx, bz);
  }

  const c = connect();
  await c.opened;
  const welcomeC = await c.next(message => message.type === 'welcome', 'snapshot welcome');
  assert.equal(welcomeC.doorOpen, true);
  assert.equal(welcomeC.players.find(player => player.id === welcomeB.id)?.kind, 'thay');
  c.socket.close();

  for (const nextZ of [-3.1, -3.4, -3.7, -3.9]) {
    await move(a, b, welcomeA.id, x, nextZ);
    z = nextZ;
  }
  a.socket.send(JSON.stringify({ type: 'door', open: false }));
  await a.next(message => message.type === 'door_error' && message.reason === 'occupied', 'reject occupied close');

  await move(a, b, welcomeA.id, x, -3.1);
  z = -3.1;
  a.socket.send(JSON.stringify({ type: 'door', open: false }));
  await Promise.all([
    a.next(message => message.type === 'door' && !message.open, 'door close for sender'),
    b.next(message => message.type === 'door' && !message.open, 'door close broadcast'),
  ]);

  while (z < -1) {
    z = Math.min(-1, z + 0.3);
    await move(a, b, welcomeA.id, x, z);
  }
  while (x > -0.8) {
    x = Math.max(-0.8, x - 0.275);
    await move(a, b, welcomeA.id, x, z);
  }
  a.socket.send(JSON.stringify({ type: 'ritual', kind: 'incense' }));
  const ritual = await b.next(message => message.type === 'ritual', 'incense broadcast');
  assert.equal(ritual.kind, 'incense');
  assert.equal(ritual.actor, welcomeA.id);
  assert.equal(ritual.incenseSlot, welcomeA.self.incenseSlot);
  b.socket.send(JSON.stringify({ type: 'ritual', kind: 'incense' }));
  const secondRitual = await a.next(message => message.type === 'ritual' && message.actor === welcomeB.id, 'second incense broadcast');
  assert.notEqual(secondRitual.incenseSlot, ritual.incenseSlot);

  console.log(JSON.stringify({
    online_room: 'ok',
    display_name: 'ok',
    named_chat: 'ok',
    door_authority_and_snapshot: 'ok',
    pass_open_door_and_occupied_close: 'ok',
    incense_broadcast: 'ok',
    per_player_incense_slots: 'ok',
    character_kind_sync: 'ok',
  }));
} finally {
  for (const socket of clients) {
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) socket.close();
  }
}
