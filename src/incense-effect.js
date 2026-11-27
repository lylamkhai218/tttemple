export const MAX_INCENSE_SMOKE_PARTICLES = 90;

export function getSmokeParticleLimit({ isCoarsePointer = false, deviceMemoryGb, saveData = false } = {}) {
  const lowMemory = Number.isFinite(deviceMemoryGb) && deviceMemoryGb > 0 && deviceMemoryGb <= 4;
  if (saveData || lowMemory) return 36;
  return isCoarsePointer ? 54 : MAX_INCENSE_SMOKE_PARTICLES;
}

export function createIncenseSmokeProfile(reducedMotion) {
  const count = reducedMotion ? 5 : 9;
  return Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const phase = reducedMotion ? 0.12 + progress * 0.76 : index / count;

    return {
      animate: !reducedMotion,
      phase,
      scale: reducedMotion ? 0.52 + progress * 0.34 : 0.3 + progress * 0.8,
      opacity: reducedMotion ? 0.56 - progress * 0.22 : 0.66 * (1 - progress),
    };
  });
}

export function getSmokeEvictionCount(activeCount, incomingCount, limit = MAX_INCENSE_SMOKE_PARTICLES) {
  if (![activeCount, incomingCount, limit].every(Number.isSafeInteger)
    || activeCount < 0
    || incomingCount < 0
    || limit < 1
    || incomingCount > limit) {
    throw new RangeError('Smoke particle counts must be safe non-negative integers within the limit');
  }

  return Math.max(0, activeCount + incomingCount - limit);
}
