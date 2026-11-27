export function guardCurrentRoomSocketMessage(isCurrentSocket, handler) {
  return event => {
    if (!isCurrentSocket()) return;
    handler(event);
  };
}

export function installRoomLifecycle({
  windowTarget,
  documentTarget,
  state,
  getSocket,
  setSocket,
  hasRetryTimer,
  clearRetryTimer,
  stopPositionUpdates,
  startPositionUpdates,
  connect,
  clearSession,
  clearRemotePlayers,
  setConnectingStatus,
  closeableReadyStates,
}) {
  function syncConnectionToVisibility() {
    if (documentTarget.hidden) {
      stopPositionUpdates();
      clearRetryTimer();
      return;
    }
    if (!state.stopped && !getSocket() && !hasRetryTimer()) connect();
    startPositionUpdates();
  }

  function stopForPageHide() {
    if (state.stopped) return;
    state.stopped = true;
    stopPositionUpdates();
    clearRetryTimer();
    clearSession();
    clearRemotePlayers();
    const previousSocket = getSocket();
    setSocket(null);
    if (previousSocket && closeableReadyStates.includes(previousSocket.readyState)) previousSocket.close();
  }

  function resumeFromBackForwardCache(event) {
    if (!event.persisted || !state.stopped) return;
    state.stopped = false;
    setConnectingStatus();
    connect();
    startPositionUpdates();
  }

  function isCurrentSocket(connection) {
    return !state.stopped && getSocket() === connection;
  }

  windowTarget.addEventListener('pagehide', stopForPageHide);
  windowTarget.addEventListener('pageshow', resumeFromBackForwardCache);
  documentTarget.addEventListener('visibilitychange', syncConnectionToVisibility);
  if (!documentTarget.hidden) connect();
  startPositionUpdates();

  return {
    isCurrentSocket,
    syncConnectionToVisibility,
    stopForPageHide,
    resumeFromBackForwardCache,
    dispose() {
      windowTarget.removeEventListener('pagehide', stopForPageHide);
      windowTarget.removeEventListener('pageshow', resumeFromBackForwardCache);
      documentTarget.removeEventListener('visibilitychange', syncConnectionToVisibility);
    },
  };
}
