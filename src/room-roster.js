import { defaultPlayerName, normalizePlayerName } from '../poc/multiplayer/name-rules.mjs';
import { DEFAULT_PLAYER_KIND, normalizePlayerKind } from '../poc/multiplayer/player-kind.mjs';

export function buildRoomRoster({ myId, myName, myKind, players = [], names = new Map(), kinds = new Map(), limit = 20 } = {}) {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(20, Math.floor(limit))) : 20;
  const entries = [];
  const seen = new Set();

  function add(id, value, self = false, kind = DEFAULT_PLAYER_KIND) {
    if (typeof id !== 'string' || !id || seen.has(id) || entries.length >= safeLimit) return;
    seen.add(id);
    entries.push({ id, name: normalizePlayerName(value) || defaultPlayerName(id), kind: normalizePlayerKind(kind) || DEFAULT_PLAYER_KIND, self });
  }

  if (myId) add(myId, myName || names.get(myId), true, myKind || kinds.get(myId));
  for (const player of players) {
    const id = typeof player === 'string' ? player : player?.id;
    if (!id || id === myId) continue;
    const cachedName = names.get(id);
    const cachedKind = kinds.get(id);
    add(id, cachedName || (typeof player === 'object' ? player.name : ''), false, cachedKind || (typeof player === 'object' ? player.kind : DEFAULT_PLAYER_KIND));
  }

  return entries;
}
