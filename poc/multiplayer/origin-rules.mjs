export function isAllowedRoomOrigin(origin, requestOrigin) {
  return typeof origin === 'string' && origin.length > 0 && origin === requestOrigin;
}
