import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPlayerName, normalizePlayerName, usernameFromFullName } from '../poc/multiplayer/name-rules.mjs';

test('normalizes and bounds public display names without HTML interpretation', () => {
  assert.equal(normalizePlayerName('  <guest>\n Alpha  '), '<guest> Alpha');
  assert.equal(Array.from(normalizePlayerName('x'.repeat(40))).length, 24);
  assert.equal(normalizePlayerName('  \u0000  '), '');
});

test('creates a stable fallback display name from a server ID', () => {
  assert.equal(defaultPlayerName('a1b2-c3d4'), 'Thí chủ A1B2');
});

test('derives the given-name plus preceding initials, including Vietnamese diacritics', () => {
  assert.equal(usernameFromFullName('Alpha Beta Gamma'), 'gammaab');
  assert.equal(usernameFromFullName('Đelta Theta'), 'thetad');
});

test('rejects missing account names instead of generating an empty username', () => {
  assert.throws(() => usernameFromFullName('---'), /letters or numbers/);
  assert.throws(() => usernameFromFullName(null), /string/);
});
