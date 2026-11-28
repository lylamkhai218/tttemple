import { DurableObject } from 'cloudflare:workers';
import { validateMove } from './movement-rules.mjs';
import { validateChat } from './chat-rules.mjs';
import { validateDoorRequest } from './door-rules.mjs';
import { isRitualKind, validateRitual } from './ritual-rules.mjs';
import { defaultPlayerName, normalizePlayerName } from './name-rules.mjs';
import { chooseSpawn } from './spawn-rules.mjs';
import { chooseIncenseSlot } from './incense-slots.mjs';
import { DEFAULT_PLAYER_KIND, normalizePlayerKind } from './player-kind.mjs';

const CAPACITY = 20;

export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.doorOpen = false;
    this.doorUpdating = false;
    this.departedSockets = new WeakSet();
    ctx.blockConcurrencyWhile(async () => { this.doorOpen = (await ctx.storage.get('doorOpen')) === true; });
  }

  recordEvent() {}

  async fetch(request) {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket required', { status: 426 });
    if (this.ctx.getWebSockets().filter(ws => ws.readyState === 1).length >= CAPACITY) {
      this.recordEvent('room_join_rejected', { reason: 'full' });
      return new Response('Room full', { status: 503 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const currentPlayers = this.players();
    const spawn = chooseSpawn(currentPlayers);
    const incenseSlot = chooseIncenseSlot(currentPlayers);
    this.ctx.acceptWebSocket(server);
    this.recordEvent('world_joined', { occupancy: this.ctx.getWebSockets().filter(ws => ws.readyState === 1).length });
    const id = crypto.randomUUID();
    const player = { id, name: defaultPlayerName(id), kind: DEFAULT_PLAYER_KIND, incenseSlot, ...spawn, updatedAt: Date.now() };
    server.serializeAttachment(player);
    server.send(JSON.stringify({ type: 'welcome', id: player.id, self: this.publicPlayer(player), players: this.players(), doorOpen: this.doorOpen }));
    this.broadcast({ type: 'joined', player: this.publicPlayer(player) }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  players(excluded) {
    return this.ctx.getWebSockets().filter(ws => ws !== excluded && ws.readyState === 1)
      .map(ws => ws.deserializeAttachment()).filter(Boolean).map(player => this.publicPlayer(player));
  }

  publicPlayer(player) {
    return {
      id: player.id,
      name: player.name,
      kind: normalizePlayerKind(player.kind) || DEFAULT_PLAYER_KIND,
      incenseSlot: Number.isInteger(player.incenseSlot) ? player.incenseSlot : 0,
      x: player.x,
      z: player.z,
    };
  }

  broadcast(message, excluded) {
    const payload = JSON.stringify(message);
    for (const socket of this.ctx.getWebSockets()) {
      if (socket !== excluded && socket.readyState === 1) {
        try { socket.send(payload); } catch { /* Closing sockets are removed by the runtime. */ }
      }
    }
  }

  notifySocketDeparture(socket) {
    let player;
    try { player = socket.deserializeAttachment(); } catch { return; }
    if (!player || this.departedSockets.has(socket) || player.departureNotified) return;
    this.departedSockets.add(socket);
    player.departureNotified = true;
    try { socket.serializeAttachment(player); } catch { /* The socket may already be closing. */ }
    this.recordEvent('connection_state_changed', { state: 'disconnected' });
    this.broadcast({ type: 'left', id: player.id }, socket);
  }

  async webSocketMessage(socket, message) {
    if (typeof message !== 'string' || message.length > 512) return;
    let data;
    try { data = JSON.parse(message); } catch { return; }
    if (!data || typeof data !== 'object') return;
    const player = socket.deserializeAttachment();
    if (!player) return;
    const now = Date.now();
    if (data.type === 'profile') {
      const name = normalizePlayerName(data.name);
      const kind = data.kind === undefined ? normalizePlayerKind(player.kind) || DEFAULT_PLAYER_KIND : normalizePlayerKind(data.kind);
      if (!name || !kind) { socket.send(JSON.stringify({ type: 'profile_error', reason: 'invalid' })); return; }
      const nameChanged = name !== player.name;
      const kindChanged = kind !== player.kind;
      if (nameChanged && player.lastProfileAt && now - player.lastProfileAt < 1000) {
        // A throttled name edit must not discard a simultaneous character-kind change.
        if (kindChanged) {
          player.kind = kind;
          socket.serializeAttachment(player);
          this.broadcast({ type: 'profile', player: this.publicPlayer(player) });
        }
        socket.send(JSON.stringify({ type: 'profile_error', reason: 'rate_limited' }));
        return;
      }
      if (!nameChanged && !kindChanged) return;
      player.name = name;
      player.kind = kind;
      if (nameChanged) player.lastProfileAt = now;
      socket.serializeAttachment(player);
      this.broadcast({ type: 'profile', player: this.publicPlayer(player) });
      return;
    }
    if (data.type === 'door') {
      const players = this.ctx.getWebSockets().filter(ws => ws.readyState === 1).map(ws => ws.deserializeAttachment()).filter(Boolean);
      const reason = this.doorUpdating ? 'busy' : validateDoorRequest(player, data.open, players);
      if (reason) { socket.send(JSON.stringify({ type: 'door_error', reason, open: this.doorOpen })); return; }
      if (data.open === this.doorOpen) { socket.send(JSON.stringify({ type: 'door', open: this.doorOpen })); return; }
      const previous = this.doorOpen;
      this.doorUpdating = true;
      this.doorOpen = data.open;
      try {
        await this.ctx.storage.put('doorOpen', data.open);
        this.broadcast({ type: 'door', open: this.doorOpen });
      } catch {
        this.doorOpen = previous;
        socket.send(JSON.stringify({ type: 'door_error', reason: 'unavailable', open: previous }));
      } finally { this.doorUpdating = false; }
      return;
    }
    if (data.type === 'chat') {
      const result = validateChat(data.text, player.lastChatAt, now);
      if (result.error) { socket.send(JSON.stringify({ type: 'chat_error', reason: result.error })); return; }
      player.lastChatAt = now;
      socket.serializeAttachment(player);
      this.broadcast({ type: 'chat', sender: player.id, senderName: player.name, text: result.text });
      return;
    }
    if (data.type === 'ritual') {
      const reason = validateRitual(player, data.kind, player.lastRitualAt, now);
      if (reason) {
        if (isRitualKind(data.kind)) this.recordEvent('ritual_result', { ritual: data.kind, reason: reason === 'too_far' ? 'forbidden' : reason });
        socket.send(JSON.stringify({ type: 'ritual_error', reason }));
        return;
      }
      player.lastRitualAt = now;
      socket.serializeAttachment(player);
      this.recordEvent('ritual_result', { ritual: data.kind, reason: 'accepted' });
      const ritual = { type: 'ritual', kind: data.kind, actor: player.id };
      if (data.kind === 'incense') ritual.incenseSlot = player.incenseSlot;
      this.broadcast(ritual);
      return;
    }
    if (data.type !== 'move' || message.length > 256) return;
    const reason = validateMove(player, data, now - player.updatedAt, this.doorOpen);
    if (reason) {
      if (reason !== 'too_fast') socket.send(JSON.stringify({ type: 'correction', player: this.publicPlayer(player) }));
      return;
    }
    const changed = player.x !== data.x || player.z !== data.z;
    player.x = data.x; player.z = data.z; player.updatedAt = now;
    socket.serializeAttachment(player);
    if (changed) this.broadcast({ type: 'moved', player: this.publicPlayer(player) }, socket);
  }

  async webSocketClose(socket) {
    this.notifySocketDeparture(socket);
    try { socket.close(1000, 'closed'); } catch { /* Already closed. */ }
  }

  async webSocketError(socket) {
    this.notifySocketDeparture(socket);
    try { socket.close(1011, 'error'); } catch { /* Already closed. */ }
  }
}
