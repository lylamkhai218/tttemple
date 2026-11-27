export function routeRoomAction({ room, mode, action, value }) {
  const handled = mode === 'local' || mode === 'public';
  if (!handled) return { handled: false, accepted: false };

  const request = action === 'door'
    ? room?.requestDoor
    : action === 'ritual'
      ? room?.requestRitual
      : null;
  const accepted = typeof request === 'function' && request.call(room, value) === true;
  return { handled: true, accepted };
}
