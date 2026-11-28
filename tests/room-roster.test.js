import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRoomRoster } from '../src/room-roster.js';

test('room roster shows the local player first and server names for remote players', () => {
  const roster = buildRoomRoster({
    myId: 'self-1',
    myName: 'Người thử A',
    myKind: 'thay',
    players: ['remote-1', { id: 'remote-2', name: 'Tên dự phòng', kind: 'co' }],
    names: new Map([['remote-1', 'Người thử B']]),
    kinds: new Map([['remote-1', 'co']]),
  });

  assert.deepEqual(roster, [
    { id: 'self-1', name: 'Người thử A', kind: 'thay', self: true },
    { id: 'remote-1', name: 'Người thử B', kind: 'co', self: false },
    { id: 'remote-2', name: 'Tên dự phòng', kind: 'co', self: false },
  ]);
});

test('room roster falls back to stable names and keeps user text as plain data', () => {
  const roster = buildRoomRoster({
    myId: 'self-1',
    myName: '<guest>\nA',
    players: ['a1b2-c3d4'],
  });

  assert.equal(roster[0].name, '<guest> A');
  assert.equal(roster[1].name, 'Thí chủ A1B2');
  assert.equal(roster[1].kind, 'thay');
});

test('room roster removes duplicates and enforces a maximum of 20 entries', () => {
  const players = Array.from({ length: 24 }, (_, index) => `remote-${index}`);
  players.push('remote-0', 'self-1');

  const roster = buildRoomRoster({ myId: 'self-1', myName: 'Mình', players, limit: 100 });

  assert.equal(roster.length, 20);
  assert.equal(new Set(roster.map(player => player.id)).size, 20);
  assert.equal(roster[0].id, 'self-1');
});
