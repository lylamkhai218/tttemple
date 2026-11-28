import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseIncenseSlot, getIncenseSlotPosition, INCENSE_SLOT_COUNT } from '../poc/multiplayer/incense-slots.mjs';

test('assigns different incense slots to players already in the room', () => {
  assert.equal(chooseIncenseSlot([]), 0);
  assert.equal(chooseIncenseSlot([{ incenseSlot: 0 }, { incenseSlot: 1 }]), 2);
  assert.equal(chooseIncenseSlot([{ incenseSlot: 0 }, { incenseSlot: 2 }]), 1);
});

test('reuses a freed slot and stays within the twenty-player brazier layout', () => {
  const full = Array.from({ length: INCENSE_SLOT_COUNT }, (_, incenseSlot) => ({ incenseSlot }));
  assert.equal(chooseIncenseSlot(full), 0);
  assert.equal(chooseIncenseSlot(full.filter(player => player.incenseSlot !== 7)), 7);
});

test('places different slots at distinct positions inside the brazier', () => {
  const station = { x: 1, z: -2 };
  const positions = Array.from({ length: INCENSE_SLOT_COUNT }, (_, slot) => getIncenseSlotPosition(station, slot));
  assert.equal(new Set(positions.map(point => `${point.x},${point.z}`)).size, INCENSE_SLOT_COUNT);
  assert.deepEqual(getIncenseSlotPosition(station, 0), { x: 0.76, z: -2.18 });
  assert.deepEqual(getIncenseSlotPosition(station, 19), { x: 1.24, z: -1.82 });
});
