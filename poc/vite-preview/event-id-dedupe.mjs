export const DEFAULT_EVENT_ID_RETENTION_MS = 5 * 60 * 1000;
export const DEFAULT_EVENT_ID_CAPACITY = 1024;

export function createEventIdDeduplicator({
  maxEntries = DEFAULT_EVENT_ID_CAPACITY,
  retentionMs = DEFAULT_EVENT_ID_RETENTION_MS,
  now = () => Date.now(),
} = {}) {
  if (!Number.isInteger(maxEntries) || maxEntries < 1) {
    throw new RangeError('Event ID capacity must be a positive integer');
  }
  if (!Number.isFinite(retentionMs) || retentionMs <= 0) {
    throw new RangeError('Event ID retention must be a positive finite duration');
  }

  const firstSeenAtById = new Map();

  function removeExpired(currentTime) {
    for (const [eventId, firstSeenAt] of firstSeenAtById) {
      if (currentTime >= firstSeenAt && currentTime - firstSeenAt >= retentionMs) {
        firstSeenAtById.delete(eventId);
      }
    }
  }

  return Object.freeze({
    accept(eventId) {
      if (typeof eventId !== 'string' || eventId.length === 0) {
        throw new TypeError('Event ID must be a non-empty string');
      }
      const currentTime = now();
      if (!Number.isFinite(currentTime)) throw new RangeError('Event ID clock must return a finite timestamp');

      removeExpired(currentTime);
      if (firstSeenAtById.has(eventId)) return false;

      while (firstSeenAtById.size >= maxEntries) {
        firstSeenAtById.delete(firstSeenAtById.keys().next().value);
      }
      firstSeenAtById.set(eventId, currentTime);
      return true;
    },
  });
}
