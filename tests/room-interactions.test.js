import test from 'node:test';
import assert from 'node:assert/strict';
import { routeRoomAction } from '../src/room-interactions.js';

test('public and local multiplayer actions use the shared room', () => {
  for (const mode of ['public', 'local']) {
    const calls = [];
    const room = {
      requestDoor(value) { calls.push(['door', value]); return true; },
      requestRitual(value) { calls.push(['ritual', value]); return true; },
    };

    assert.deepEqual(routeRoomAction({ room, mode, action: 'door', value: true }), { handled: true, accepted: true });
    assert.deepEqual(routeRoomAction({ room, mode, action: 'ritual', value: 'incense' }), { handled: true, accepted: true });
    assert.deepEqual(calls, [['door', true], ['ritual', 'incense']]);
  }
});

test('standalone gameplay keeps local interactions and offline shared rooms report failure', () => {
  assert.deepEqual(routeRoomAction({ room: null, mode: 'standalone', action: 'door', value: true }), { handled: false, accepted: false });
  assert.deepEqual(routeRoomAction({ room: null, mode: 'public', action: 'door', value: true }), { handled: true, accepted: false });
});
