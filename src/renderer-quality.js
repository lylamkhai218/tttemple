export function chooseRendererPixelRatio({
  devicePixelRatio,
  isCoarsePointer = false,
  deviceMemoryGb,
  saveData = false,
}) {
  const requestedRatio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0
    ? devicePixelRatio
    : 1;
  const lowMemory = Number.isFinite(deviceMemoryGb) && deviceMemoryGb > 0 && deviceMemoryGb <= 4;
  const maxRatio = saveData || lowMemory ? 1 : isCoarsePointer ? 1.25 : 1.5;
  return Math.min(requestedRatio, maxRatio);
}

export function shouldUseRendererAntialias({
  isCoarsePointer = false,
  deviceMemoryGb,
  saveData = false,
} = {}) {
  const lowMemory = Number.isFinite(deviceMemoryGb) && deviceMemoryGb > 0 && deviceMemoryGb <= 4;
  return !(isCoarsePointer || saveData || lowMemory);
}

export function createFrameLimiter(maxFramesPerSecond = 60) {
  if (!Number.isFinite(maxFramesPerSecond) || maxFramesPerSecond <= 0) {
    throw new RangeError('Frame limit must be a positive finite number');
  }

  const frameInterval = 1000 / maxFramesPerSecond;
  let previousTimestamp = null;
  let elapsedSinceRender = 0;

  return {
    reset() {
      previousTimestamp = null;
      elapsedSinceRender = 0;
    },
    shouldRender(timestamp) {
      if (!Number.isFinite(timestamp)) return false;
      if (previousTimestamp === null) {
        previousTimestamp = timestamp;
        return true;
      }

      elapsedSinceRender += Math.max(0, timestamp - previousTimestamp);
      previousTimestamp = timestamp;
      if (elapsedSinceRender < frameInterval) return false;
      elapsedSinceRender %= frameInterval;
      return true;
    },
  };
}
