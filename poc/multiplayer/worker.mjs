// Local, anonymous synthetic POC. Do not deploy or connect to real accounts.
import { GameRoom } from './game-room.mjs';
import { emitRoomEvent } from './telemetry.mjs';

export class TestRoom extends GameRoom {
  recordEvent(name, properties) {
    emitRoomEvent(name, properties);
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/room') return new Response('Not found', { status: 404 });
    return env.ROOM.get(env.ROOM.idFromName('local-synthetic-room')).fetch(request);
  },
};
