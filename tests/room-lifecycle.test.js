import test from 'node:test';
import assert from 'node:assert/strict';
import { guardCurrentRoomSocketMessage, installRoomLifecycle } from '../src/room-lifecycle.js';

class EventTargetFake {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) || new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }
  removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
  dispatch(type, event = {}) { for (const listener of this.listeners.get(type) || []) listener(event); }
}

function makeRoom({ hidden = false, readyState = 1 } = {}) {
  const windowTarget = new EventTargetFake();
  const documentTarget = new EventTargetFake();
  documentTarget.hidden = hidden;
  const state = { stopped: false };
  const counters = { connects: 0, starts: 0, stops: 0, retriesCleared: 0, sessionsCleared: 0, playersCleared: 0, statusUpdates: 0 };
  let socket = null;
  let retryPending = false;
  let nextReadyState = readyState;
  function connect() {
    counters.connects++;
    socket = { readyState: nextReadyState, closeCount: 0, close() { this.closeCount++; } };
  }
  const lifecycle = installRoomLifecycle({
    windowTarget,
    documentTarget,
    state,
    getSocket: () => socket,
    setSocket: value => { socket = value; },
    hasRetryTimer: () => retryPending,
    clearRetryTimer: () => { retryPending = false; counters.retriesCleared++; },
    stopPositionUpdates: () => { counters.stops++; },
    startPositionUpdates: () => { counters.starts++; },
    connect,
    clearSession: () => { counters.sessionsCleared++; },
    clearRemotePlayers: () => { counters.playersCleared++; },
    setConnectingStatus: () => { counters.statusUpdates++; },
    closeableReadyStates: [0, 1],
  });
  return {
    lifecycle, state, counters, windowTarget, documentTarget,
    get socket() { return socket; },
    set socket(value) { socket = value; },
    get retryPending() { return retryPending; },
    set retryPending(value) { retryPending = value; },
    set nextReadyState(value) { nextReadyState = value; },
  };
}

test('pagehide clears presence and pageshow.persisted reconnects with a fresh socket', () => {
  const room = makeRoom();
  const oldSocket = room.socket;
  assert.equal(room.counters.connects, 1);
  assert.equal(room.lifecycle.isCurrentSocket(oldSocket), true);

  room.windowTarget.dispatch('pagehide');
  assert.equal(room.state.stopped, true);
  assert.equal(room.socket, null);
  assert.equal(oldSocket.closeCount, 1);
  assert.equal(room.counters.sessionsCleared, 1);
  assert.equal(room.counters.playersCleared, 1);
  assert.equal(room.lifecycle.isCurrentSocket(oldSocket), false);

  room.windowTarget.dispatch('pagehide');
  room.windowTarget.dispatch('pageshow', { persisted: false });
  assert.equal(room.counters.connects, 1);
  assert.equal(room.counters.sessionsCleared, 1);

  room.windowTarget.dispatch('pageshow', { persisted: true });
  assert.equal(room.state.stopped, false);
  assert.equal(room.counters.statusUpdates, 1);
  assert.equal(room.counters.connects, 2);
  assert.equal(room.lifecycle.isCurrentSocket(room.socket), true);
  assert.equal(room.counters.starts, 2);
  room.lifecycle.dispose();
});

test('hidden tabs keep an open socket, pause updates, and reconnect after a hidden retry is cleared', () => {
  const room = makeRoom();
  const openSocket = room.socket;
  room.documentTarget.hidden = true;
  room.documentTarget.dispatch('visibilitychange');
  assert.equal(room.counters.stops, 1);
  assert.equal(room.socket, openSocket);
  assert.equal(openSocket.closeCount, 0);

  room.documentTarget.hidden = false;
  room.documentTarget.dispatch('visibilitychange');
  assert.equal(room.counters.connects, 1);
  assert.equal(room.counters.starts, 2);

  room.socket = null;
  room.retryPending = true;
  room.documentTarget.hidden = true;
  room.documentTarget.dispatch('visibilitychange');
  assert.equal(room.retryPending, false);
  room.documentTarget.hidden = false;
  room.documentTarget.dispatch('visibilitychange');
  assert.equal(room.counters.connects, 2);
  assert.ok(room.counters.retriesCleared >= 2);
  room.lifecycle.dispose();
});

test('pagehide closes a connecting socket and does not resume without persisted pageshow', () => {
  const room = makeRoom({ readyState: 0 });
  const connectingSocket = room.socket;
  room.windowTarget.dispatch('pagehide');
  assert.equal(connectingSocket.closeCount, 1);
  room.windowTarget.dispatch('pageshow', { persisted: false });
  assert.equal(room.counters.connects, 1);
  assert.equal(room.state.stopped, true);
  room.lifecycle.dispose();
});

test('messages from a socket replaced by pagehide are ignored', () => {
  const room = makeRoom();
  const oldSocket = room.socket;
  const received = [];
  const oldMessageHandler = guardCurrentRoomSocketMessage(
    () => room.lifecycle.isCurrentSocket(oldSocket),
    event => received.push(event.data),
  );

  oldMessageHandler({ data: 'current' });
  room.windowTarget.dispatch('pagehide');
  oldMessageHandler({ data: 'stale' });
  assert.deepEqual(received, ['current']);

  room.windowTarget.dispatch('pageshow', { persisted: true });
  const newSocket = room.socket;
  const newMessageHandler = guardCurrentRoomSocketMessage(
    () => room.lifecycle.isCurrentSocket(newSocket),
    event => received.push(event.data),
  );
  newMessageHandler({ data: 'resumed' });
  assert.deepEqual(received, ['current', 'resumed']);
  room.lifecycle.dispose();
});
