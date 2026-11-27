import { GameRoom } from './game-room.mjs';
import { isAllowedRoomOrigin } from './origin-rules.mjs';

const ROOM_NAME = 'tttemple-public-world-v1';

export class OnlineRoom extends GameRoom {}

function jsonResponse(status, value) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') return jsonResponse(200, { ok: true, service: 'tttemple-multiplayer' });
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname !== '/api/room') return jsonResponse(404, { error: 'not_found' });
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET', 'cache-control': 'no-store' } });
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket required', { status: 426 });
      const origin = request.headers.get('Origin');
      if (!isAllowedRoomOrigin(origin, url.origin)) return jsonResponse(403, { error: 'origin_not_allowed' });
      const room = env.ROOM.get(env.ROOM.idFromName(ROOM_NAME));
      return room.fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
