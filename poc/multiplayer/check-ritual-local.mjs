import assert from 'node:assert/strict';

const sockets = [];
const roomUrl = process.env.ROOM_URL || 'ws://127.0.0.1:8796/room';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitFor(condition, description) {
  const deadline = Date.now() + 8000;
  while (!condition()) {
    if (Date.now() > deadline) throw new Error(`Timeout: ${description}`);
    await delay(10);
  }
}

function connect() {
  const socket = new WebSocket(roomUrl);
  const messages = [];
  sockets.push(socket);
  socket.addEventListener('message', event => messages.push(JSON.parse(event.data)));
  return { socket, messages };
}

try {
  const playerA = connect();
  const playerB = connect();
  await waitFor(
    () => playerA.messages.some(message => message.type === 'welcome')
      && playerB.messages.some(message => message.type === 'welcome'),
    'two clients',
  );

  const own = playerA.messages.find(message => message.type === 'welcome');
  const recipient = playerB.messages.find(message => message.type === 'welcome');
  let x = own.self.x, z = own.self.z;
  const sendPosition = async (nextX, nextZ) => {
    playerA.socket.send(JSON.stringify({ type: 'move', x: nextX, z: nextZ }));
    x = nextX;
    z = nextZ;
    await delay(100);
  };

  while (z > -1) await sendPosition(x, Math.max(-1, z - 0.3));
  while (x > -2.5) await sendPosition(Math.max(-2.5, x - 0.275), z);

  playerA.socket.send(JSON.stringify({ type: 'ritual', kind: 'incense' }));
  await waitFor(
    () => playerB.messages.some(message => message.type === 'ritual'),
    'ritual broadcast to the second client',
  );
  const event = playerB.messages.find(message => message.type === 'ritual');
  assert.equal(event.kind, 'incense');
  assert.equal(event.actor, own.id);
  assert.ok(recipient.id !== event.actor);
  console.log(JSON.stringify({ two_clients: 'ok', incense_broadcast: 'ok', actor_identity: 'server-assigned' }));
} finally {
  for (const socket of sockets) {
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) socket.close();
  }
}
