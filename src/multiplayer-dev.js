import * as THREE from 'three';
import { groundHeight } from './world.js';
import { defaultPlayerName, normalizePlayerName } from '../poc/multiplayer/name-rules.mjs';
import { guardCurrentRoomSocketMessage, installRoomLifecycle } from './room-lifecycle.js';
import { resolveChatSenderName } from './chat-presentation.js';
import { buildRoomRoster } from './room-roster.js';
import { nextChatUnreadCount } from './chat-notifications.js';
import { DEFAULT_PLAYER_KIND, normalizePlayerKind } from '../poc/multiplayer/player-kind.mjs';

// Shared room client for the localhost experiment and the anonymous public room.
export function startLocalRoom(scene, getPosition, clearMovement = () => {}, onDoor = () => {}, onDoorError = () => {}, onRitual = () => {}, onRitualError = () => {}, options = {}) {
  const publicRoom = options.publicRoom === true;
  const roomLabel = publicRoom ? 'Phòng chùa chung' : 'Phòng thử cục bộ';
  const status = document.createElement('div');
  status.className = 'local-room-status';
  status.setAttribute('role', 'status');
  status.dataset.state = 'connecting';
  status.textContent = `${roomLabel}: đang kết nối`;
  document.querySelector('.overlay').append(status);
  const roster = document.createElement('section');
  roster.className = 'local-room-roster';
  roster.setAttribute('aria-label', publicRoom ? 'Người chơi đang ở chùa' : 'Người chơi trong phòng thử');
  roster.hidden = true;
  roster.innerHTML = '<button class="local-room-roster-toggle" type="button" aria-expanded="true"><span>Người chơi</span><span class="local-room-roster-count"></span></button><ol class="local-room-roster-list" aria-live="polite"></ol>';
  document.querySelector('.overlay').append(roster);
  const rosterToggle = roster.querySelector('.local-room-roster-toggle');
  const rosterCount = roster.querySelector('.local-room-roster-count');
  const rosterList = roster.querySelector('.local-room-roster-list');
  let rosterOpen = true;
  rosterToggle.addEventListener('click', () => {
    rosterOpen = !rosterOpen;
    rosterList.hidden = !rosterOpen;
    rosterToggle.setAttribute('aria-expanded', String(rosterOpen));
  });
  const chat = document.createElement('section');
  chat.className = 'local-chat';
  chat.setAttribute('aria-label', publicRoom ? 'Trò chuyện phòng chùa chung' : 'Trò chuyện thử cục bộ');
  chat.innerHTML = `<button class="local-chat-toggle" type="button" aria-expanded="false" aria-controls="local-chat-panel"><span class="local-chat-toggle-label">Chat thử</span><span class="local-chat-unread" aria-live="polite" hidden></span></button><div class="local-chat-panel" id="local-chat-panel" hidden><p>Chỉ thử trên máy này. Không gửi thông tin thật.</p><div class="local-chat-messages" role="log" aria-label="Tin nhắn thử"></div><p class="local-chat-feedback" role="status"></p><form><label for="local-chat-input">Tin nhắn thử</label><div class="local-chat-entry"><input id="local-chat-input" maxlength="120" autocomplete="off"><button type="submit">Gửi</button></div></form></div>`;
  document.querySelector('.overlay').append(chat);
  const chatToggle = chat.querySelector('.local-chat-toggle'), chatPanel = chat.querySelector('.local-chat-panel');
  const chatToggleLabel = chat.querySelector('.local-chat-toggle-label'), chatUnread = chat.querySelector('.local-chat-unread');
  const chatInput = chat.querySelector('input'), chatMessages = chat.querySelector('.local-chat-messages');
  const chatFeedback = chat.querySelector('.local-chat-feedback');
  const displayNameInput = document.querySelector('.player-name');
  try {
    const savedName = normalizePlayerName(localStorage.getItem('tttemple-display-name') || '');
    if (savedName && displayNameInput) {
      displayNameInput.value = savedName;
      displayNameInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
  } catch { /* Private browsing may disable local storage. */ }
  const chatLabel = publicRoom ? 'Chat phòng' : 'Chat thử';
  chatToggleLabel.textContent = chatLabel;
  let unreadCount = 0;
  function updateChatUnread() {
    chatUnread.hidden = unreadCount === 0;
    chatUnread.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
    chatToggle.setAttribute('aria-label', unreadCount ? `${chatLabel}, ${unreadCount} tin nhắn mới` : chatLabel);
    chatToggle.title = unreadCount ? `${unreadCount} tin nhắn mới` : chatLabel;
  }
  chat.querySelector('.local-chat-panel > p').textContent = publicRoom
    ? 'Tin nhắn hiển thị công khai. Đừng gửi thông tin riêng tư.'
    : 'Chỉ thử trên máy này. Không gửi thông tin thật.';
  chatToggle.addEventListener('click', () => {
    chatPanel.hidden = !chatPanel.hidden;
    chatToggle.setAttribute('aria-expanded', String(!chatPanel.hidden));
    if (!chatPanel.hidden) { unreadCount = 0; updateChatUnread(); }
  });
  chatInput.addEventListener('focus', clearMovement);
  chat.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!socket || socket.readyState !== WebSocket.OPEN || !myId) { chatFeedback.textContent = 'Chưa kết nối phòng thử.'; return; }
    if (!chatInput.value.trim()) return;
    socket.send(JSON.stringify({ type: 'chat', text: chatInput.value }));
    chatFeedback.textContent = '';
  });
  function addChat(message) {
    if (typeof message.text !== 'string' || typeof message.sender !== 'string') return;
    const line = document.createElement('p');
    const sender = resolveChatSenderName(message, { myId, myName, names });
    line.textContent = `${sender}: ${message.text}`;
    if (message.sender === myId && chatInput.value.trim() === message.text) chatInput.value = '';
    chatMessages.append(line);
    while (chatMessages.childElementCount > 30) chatMessages.firstElementChild.remove();
    chatMessages.scrollTop = chatMessages.scrollHeight;
    unreadCount = nextChatUnreadCount(unreadCount, message, { myId, panelOpen: !chatPanel.hidden });
    updateChatUnread();
  }
  const players = new Map();
  const names = new Map();
  const kinds = new Map();
  const bodyGeometry = new THREE.CapsuleGeometry(.3, .65, 4, 8);
  const headGeometry = new THREE.SphereGeometry(.25, 12, 8);
  const headMaterial = new THREE.MeshStandardMaterial({ color: '#e2b896', roughness: 1 });
  const remoteRobeGeometry = new THREE.ConeGeometry(.4, .85, 12);
  const remoteScarfGeometry = new THREE.TorusGeometry(.21, .045, 8, 16, Math.PI);
  const remoteHoodGeometry = new THREE.SphereGeometry(.27, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const remoteVeilGeometry = new THREE.BoxGeometry(.35, .45, .12);
  const remoteStyles = {
    thay: {
      robe: new THREE.MeshStandardMaterial({ color: '#a65c45', roughness: 1 }),
      scarf: new THREE.MeshStandardMaterial({ color: '#d7c6a1', roughness: 1 }),
      hood: new THREE.MeshStandardMaterial({ color: '#a2a29b', roughness: 1 }),
    },
    co: {
      robe: new THREE.MeshStandardMaterial({ color: '#8d8c85', roughness: 1 }),
      scarf: new THREE.MeshStandardMaterial({ color: '#d9d7cd', roughness: 1 }),
      hood: new THREE.MeshStandardMaterial({ color: '#b9b9b2', roughness: 1 }),
    },
  };
  const lifecycleState = { stopped: false };
  let myId = null, socket = null, retryTimer = null, positionTimer = null, attempts = 0, lastSentPosition = null;
  let myName = '';
  let myKind = DEFAULT_PLAYER_KIND;
  function renderRoster() {
    const rosterPlayers = [...players.keys()].map(id => ({ id, kind: kinds.get(id) }));
    const entries = buildRoomRoster({ myId, myName, myKind, players: rosterPlayers, names, kinds, limit: 20 });
    roster.hidden = !myId;
    rosterCount.textContent = publicRoom ? `${entries.length}/20` : String(entries.length);
    rosterToggle.setAttribute('aria-label', `Người chơi (${rosterCount.textContent})`);
    rosterList.replaceChildren(...entries.map(entry => {
      const item = document.createElement('li');
      const kindLabel = entry.kind === 'co' ? 'sư cô' : 'sư thầy';
      item.textContent = entry.self ? `${entry.name} (mình · ${kindLabel})` : `${entry.name} · ${kindLabel}`;
      item.dataset.self = String(entry.self);
      return item;
    }));
    rosterList.hidden = !rosterOpen;
  }
  displayNameInput?.addEventListener('change', () => {
    const name = normalizePlayerName(displayNameInput.value);
    if (!name) return;
    displayNameInput.value = name;
    try { localStorage.setItem('tttemple-display-name', name); } catch { /* Name remains for this session. */ }
    myName = name;
    if (myId) names.set(myId, name);
    renderRoster();
    if (socket?.readyState === WebSocket.OPEN && myId) socket.send(JSON.stringify({ type: 'profile', name, kind: myKind }));
  });
  const updateStatus = () => { const text = `${roomLabel}: ${players.size + 1}${publicRoom ? '/20' : ''} người`; status.dataset.state = 'connected'; if (status.textContent !== text) status.textContent = text; };
  function setNameTag(avatar, value) {
    const name = normalizePlayerName(value) || 'Thí chủ';
    if (avatar.userData.name === name) return;
    let tag = avatar.userData.nameTag;
    if (!tag) {
      const canvas = document.createElement('canvas'); canvas.width = 384; canvas.height = 96;
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
      tag = new THREE.Sprite(material); tag.scale.set(1.9, .48, 1); tag.position.y = 2.22;
      avatar.add(tag); avatar.userData.nameTag = tag; avatar.userData.nameCanvas = canvas;
    }
    const ctx = avatar.userData.nameCanvas.getContext('2d');
    ctx.clearRect(0, 0, 384, 96); ctx.fillStyle = 'rgba(31,52,41,.88)';
    ctx.beginPath(); ctx.roundRect(8, 8, 368, 80, 22); ctx.fill();
    ctx.font = 'bold 30px sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, 192, 48, 336);
    tag.material.map.needsUpdate = true; avatar.userData.name = name;
  }
  function setRemoteKind(avatar, value) {
    const kind = normalizePlayerKind(value) || DEFAULT_PLAYER_KIND;
    if (avatar.userData.kind === kind) return false;
    const style = remoteStyles[kind];
    const parts = avatar.userData.kindParts;
    if (!style || !parts) return false;
    parts.body.material = style.robe;
    parts.robe.material = style.robe;
    parts.scarf.material = style.scarf;
    parts.hood.material = style.hood;
    parts.hood.visible = kind === 'co';
    parts.veil.visible = kind === 'co';
    avatar.userData.kind = kind;
    return true;
  }
  function clearRemotePlayers() {
    for (const avatar of players.values()) {
      scene.remove(avatar);
      avatar.userData.nameTag?.material.map.dispose();
      avatar.userData.nameTag?.material.dispose();
    }
    players.clear();
    names.clear();
    kinds.clear();
  }
  function updatePlayer(player) {
    if (!player || player.id === myId) return;
    let avatar = players.get(player.id);
    if (!avatar) {
      avatar = new THREE.Group();
      const style = remoteStyles[DEFAULT_PLAYER_KIND];
      const body = new THREE.Mesh(bodyGeometry, style.robe); body.position.y = .8;
      const robe = new THREE.Mesh(remoteRobeGeometry, style.robe); robe.position.y = .65;
      const head = new THREE.Mesh(headGeometry, headMaterial); head.position.y = 1.5;
      const scarf = new THREE.Mesh(remoteScarfGeometry, style.scarf); scarf.position.set(0, 1.31, .02); scarf.rotation.x = Math.PI / 2;
      const hood = new THREE.Mesh(remoteHoodGeometry, style.hood); hood.position.y = 1.53; hood.visible = false;
      const veil = new THREE.Mesh(remoteVeilGeometry, style.hood); veil.position.set(0, 1.27, -.18); veil.visible = false;
      avatar.add(body, robe, head, scarf, hood, veil); scene.add(avatar); players.set(player.id, avatar);
      avatar.userData.kindParts = { body, robe, scarf, hood, veil };
      avatar.position.set(player.x, groundHeight(player.x, player.z), player.z);
      avatar.userData.target = new THREE.Vector3();
    }
    const name = normalizePlayerName(player.name) || defaultPlayerName(player.id);
    const kind = normalizePlayerKind(player.kind) || DEFAULT_PLAYER_KIND;
    const nameChanged = names.get(player.id) !== name;
    const kindChanged = kinds.get(player.id) !== kind;
    names.set(player.id, name);
    kinds.set(player.id, kind);
    setRemoteKind(avatar, kind);
    setNameTag(avatar, name);
    avatar.userData.target.set(player.x, groundHeight(player.x, player.z), player.z);
    if (nameChanged || kindChanged) renderRoster();
    updateStatus();
  }
  function connect() {
    if (lifecycleState.stopped || document.hidden) return;
    const connection = new WebSocket(options.endpoint || 'ws://127.0.0.1:8796/room');
    socket = connection;
    lastSentPosition = null;
    connection.addEventListener('message', guardCurrentRoomSocketMessage(
      () => lifecycle.isCurrentSocket(connection),
      event => {
        let message;
        try { message = JSON.parse(event.data); } catch { return; }
        if (message.type === 'welcome') {
          myId = message.id; attempts = 0;
          clearRemotePlayers();
          myName = normalizePlayerName(options.getDisplayName?.());
          if (!myName || myName === 'Người chơi') myName = normalizePlayerName(message.self?.name) || defaultPlayerName(myId);
          myKind = normalizePlayerKind(options.getCharacterKind?.()) || normalizePlayerKind(message.self?.kind) || DEFAULT_PLAYER_KIND;
          names.set(myId, myName);
          kinds.set(myId, myKind);
          renderRoster();
          options.onDisplayName?.(myName);
          if (myName !== message.self?.name || myKind !== message.self?.kind) connection.send(JSON.stringify({ type: 'profile', name: myName, kind: myKind }));
          if (typeof message.doorOpen === 'boolean') onDoor(message.doorOpen, false);
          const position = getPosition();
          position.x = message.self.x; position.z = message.self.z;
          for (const player of message.players) updatePlayer(player);
          updateStatus();
        } else if (message.type === 'door' && typeof message.open === 'boolean') onDoor(message.open, true);
        else if (message.type === 'profile') updatePlayer(message.player);
        else if (message.type === 'door_error') {
          if (typeof message.open === 'boolean') onDoor(message.open, false);
          onDoorError(message.reason);
        }
        else if (message.type === 'ritual' && typeof message.kind === 'string' && typeof message.actor === 'string') onRitual(message.kind, message.actor === myId, message.actor, message.incenseSlot);
        else if (message.type === 'ritual_error') onRitualError(message.reason);
        else if (message.type === 'chat') addChat(message);
        else if (message.type === 'chat_error') chatFeedback.textContent = message.reason === 'rate_limited' ? 'Thí chủ hãy đợi một chút trước khi gửi tiếp.' : 'Tin nhắn chưa hợp lệ.';
        else if (message.type === 'profile_error') chatFeedback.textContent = message.reason === 'rate_limited' ? 'Đợi một chút trước khi đổi tên.' : 'Tên hiển thị chưa hợp lệ.';
        else if (message.type === 'correction') {
          const position = getPosition();
          position.x = message.player.x; position.z = message.player.z;
        } else if (message.type === 'joined' || message.type === 'moved') updatePlayer(message.player);
        else if (message.type === 'left') {
          const avatar = players.get(message.id);
          if (avatar) { scene.remove(avatar); avatar.userData.nameTag?.material.map.dispose(); avatar.userData.nameTag?.material.dispose(); players.delete(message.id); names.delete(message.id); kinds.delete(message.id); renderRoster(); updateStatus(); }
        }
      },
    ));
    connection.addEventListener('close', () => {
      if (!lifecycle.isCurrentSocket(connection)) return;
      socket = null;
      myId = null;
      clearRemotePlayers();
      renderRoster();
      status.dataset.state = 'reconnecting';
      lastSentPosition = null;
      status.textContent = `${roomLabel}: đang kết nối lại`;
      if (document.hidden) return;
      retryTimer = setTimeout(() => { retryTimer = null; connect(); }, Math.min(500 * 2 ** attempts++, 5000));
    });
    connection.addEventListener('error', () => { if (socket !== connection) return; status.dataset.state = 'error'; status.textContent = `${roomLabel}: chưa kết nối được`; });
  }
  function startPositionUpdates() {
    if (lifecycleState.stopped || document.hidden || positionTimer) return;
    positionTimer = setInterval(() => {
      if (!socket || socket.readyState !== WebSocket.OPEN || !myId) return;
      const { x, z } = getPosition();
      if (lastSentPosition && lastSentPosition.x === x && lastSentPosition.z === z) return;
      socket.send(JSON.stringify({ type: 'move', x, z }));
      lastSentPosition = { x, z };
    }, 100);
  }
  function stopPositionUpdates() {
    clearInterval(positionTimer); positionTimer = null;
  }
  const lifecycle = installRoomLifecycle({
    windowTarget: window,
    documentTarget: document,
    state: lifecycleState,
    getSocket: () => socket,
    setSocket: value => { socket = value; },
    hasRetryTimer: () => retryTimer !== null,
    clearRetryTimer: () => { clearTimeout(retryTimer); retryTimer = null; },
    stopPositionUpdates,
    startPositionUpdates,
    connect,
    clearSession: () => { myId = null; lastSentPosition = null; },
    clearRemotePlayers,
    setConnectingStatus: () => {
      status.dataset.state = 'connecting';
      status.textContent = `${roomLabel}: đang kết nối`;
    },
    closeableReadyStates: [WebSocket.OPEN, WebSocket.CONNECTING],
  });
  return { requestDoor(open) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !myId) return false;
    socket.send(JSON.stringify({ type: 'door', open }));
    return true;
  }, requestRitual(kind) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !myId) return false;
    socket.send(JSON.stringify({ type: 'ritual', kind }));
    return true;
  }, setDisplayName(value) {
    const name = normalizePlayerName(value);
    if (!name) return false;
    myName = name;
    if (myId) names.set(myId, name);
    renderRoster();
    if (socket?.readyState === WebSocket.OPEN && myId) socket.send(JSON.stringify({ type: 'profile', name, kind: myKind }));
    return true;
  }, setCharacterKind(value) {
    const kind = normalizePlayerKind(value);
    if (!kind) return false;
    myKind = kind;
    if (myId) kinds.set(myId, kind);
    renderRoster();
    if (socket?.readyState === WebSocket.OPEN && myId) socket.send(JSON.stringify({ type: 'profile', name: myName, kind }));
    return true;
  }, update(dt) {
    for (const avatar of players.values()) avatar.position.lerp(avatar.userData.target, 1 - Math.exp(-12 * dt));
  } };
}
