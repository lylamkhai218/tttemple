export const PLAYER_NAME_MAX_LENGTH = 24;

export function normalizePlayerName(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  return Array.from(cleaned).slice(0, PLAYER_NAME_MAX_LENGTH).join('');
}

export function defaultPlayerName(id) {
  const suffix = String(id ?? '').replace(/[^a-f0-9]/gi, '').slice(0, 4).toUpperCase();
  return `Thí chủ ${suffix || '????'}`;
}

export function usernameFromFullName(fullName) {
  if (typeof fullName !== 'string') throw new TypeError('Full name must be a string');
  const parts = fullName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[Đđ]/g, 'd')
    .toLowerCase()
    .trim()
    .split(/\s+/u)
    .map((part) => part.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  if (!parts.length) throw new TypeError('Full name must include letters or numbers');
  const givenName = parts.pop();
  return givenName + parts.map((part) => part[0]).join('');
}
