export const MAX_CHAT_UNREAD = 99;

export function nextChatUnreadCount(count, message, { myId, panelOpen } = {}) {
  const current = Number.isSafeInteger(count) ? Math.max(0, count) : 0;
  if (panelOpen || typeof message?.sender !== 'string' || !message.sender || message.sender === myId) return current;
  return Math.min(MAX_CHAT_UNREAD, current + 1);
}
