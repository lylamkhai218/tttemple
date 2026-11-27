const columns = [-5, -2.5, 2.5, 5];
const rows = [8, 10.5, 13, 15.5, 18];
const MIN_SPAWN_DISTANCE = 2.2;

export const SPAWN_POINTS = Object.freeze([
  { x: 0, z: 8 },
  ...rows.flatMap((z) => columns.map((x) => ({ x, z }))),
]);

export function chooseSpawn(players = []) {
  let best = SPAWN_POINTS[0];
  let bestDistance = -Infinity;

  for (const point of SPAWN_POINTS) {
    const nearestPlayer = players.reduce((nearest, player) => Math.min(
      nearest,
      Math.hypot(point.x - player.x, point.z - player.z),
    ), Infinity);
    if (nearestPlayer >= MIN_SPAWN_DISTANCE) return { ...point };
    if (nearestPlayer > bestDistance) {
      best = point;
      bestDistance = nearestPlayer;
    }
  }

  return { ...best };
}
