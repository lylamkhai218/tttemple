import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedRoomOrigin } from '../poc/multiplayer/origin-rules.mjs';

test('room origin gate requires a present, exact same-origin value', () => {
  assert.equal(isAllowedRoomOrigin('https://game.example', 'https://game.example'), true);
  assert.equal(isAllowedRoomOrigin('https://untrusted.example', 'https://game.example'), false);
  assert.equal(isAllowedRoomOrigin(undefined, 'https://game.example'), false);
  assert.equal(isAllowedRoomOrigin('', 'https://game.example'), false);
});
