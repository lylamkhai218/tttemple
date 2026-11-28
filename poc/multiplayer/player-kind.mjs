export const DEFAULT_PLAYER_KIND = 'thay';
const PLAYER_KINDS = new Set([DEFAULT_PLAYER_KIND, 'co']);

export function normalizePlayerKind(kind) {
  return typeof kind === 'string' && PLAYER_KINDS.has(kind) ? kind : null;
}
