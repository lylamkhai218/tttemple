import { defaultPlayerName, normalizePlayerName } from '../poc/multiplayer/name-rules.mjs';

export function resolveChatSenderName(message, { myId, myName, names }) {
  const senderId = typeof message?.sender === 'string' ? message.sender : '';
  if (senderId && senderId === myId) {
    return `${normalizePlayerName(message.senderName) || normalizePlayerName(myName) || 'Thí chủ'} (mình)`;
  }

  const authoritativeName = normalizePlayerName(message?.senderName);
  if (senderId && authoritativeName) {
    names.set(senderId, authoritativeName);
    return authoritativeName;
  }
  return names.get(senderId) || defaultPlayerName(senderId);
}
