export const INCENSE_SLOT_COUNT = 20;
const SLOT_COLUMNS = 5;
const SLOT_SPACING = 0.12;

export function chooseIncenseSlot(players = []) {
  const occupied = new Set(players.map(player => player?.incenseSlot).filter(slot => Number.isInteger(slot) && slot >= 0 && slot < INCENSE_SLOT_COUNT));
  for (let slot = 0; slot < INCENSE_SLOT_COUNT; slot++) {
    if (!occupied.has(slot)) return slot;
  }
  return 0;
}

export function getIncenseSlotPosition(station, slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= INCENSE_SLOT_COUNT) return { x: station.x, z: station.z };
  const column = slot % SLOT_COLUMNS;
  const row = Math.floor(slot / SLOT_COLUMNS);
  return {
    x: station.x + (column - 2) * SLOT_SPACING,
    z: station.z + (row - 1.5) * SLOT_SPACING,
  };
}
