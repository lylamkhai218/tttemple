import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseSpawn, SPAWN_POINTS } from '../poc/multiplayer/spawn-rules.mjs';

test('first guest keeps the central entrance spawn', () => {
  assert.deepEqual(chooseSpawn(), { x: 0, z: 8 });
});

test('chooses separated spawn points for a full 20-player room', () => {
  const players = [];
  for (let i = 0; i < 20; i++) {
    const spawn = chooseSpawn(players);
    assert.ok(players.every((player) => Math.hypot(player.x - spawn.x, player.z - spawn.z) >= 2.2));
    players.push(spawn);
  }
  assert.equal(new Set(players.map(({ x, z }) => `${x},${z}`)).size, 20);
  assert.equal(SPAWN_POINTS.length, 21);
});

test('chooses the least-crowded candidate when every spawn is occupied', () => {
  const occupants = SPAWN_POINTS.map(({ x, z }) => ({ x, z }));
  const spawn = chooseSpawn(occupants);
  assert.ok(Number.isFinite(spawn.x) && Number.isFinite(spawn.z));
  assert.deepEqual(spawn, SPAWN_POINTS[0]);
});
