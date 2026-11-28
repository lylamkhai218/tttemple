import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_CHAT_UNREAD, nextChatUnreadCount } from '../src/chat-notifications.js';

test('counts remote messages while chat is closed and ignores own or open-panel messages', () => {
  assert.equal(nextChatUnreadCount(0, { sender: 'other' }, { myId: 'self', panelOpen: true }), 0);
  assert.equal(nextChatUnreadCount(0, { sender: 'self' }, { myId: 'self', panelOpen: false }), 0);
  assert.equal(nextChatUnreadCount(0, { sender: 'other' }, { myId: 'self', panelOpen: false }), 1);
  assert.equal(nextChatUnreadCount(4, { sender: 'other' }, { myId: 'self', panelOpen: false }), 5);
});

test('caps the unread badge and ignores malformed messages', () => {
  assert.equal(nextChatUnreadCount(MAX_CHAT_UNREAD, { sender: 'other' }, { myId: 'self' }), MAX_CHAT_UNREAD);
  assert.equal(nextChatUnreadCount(3, {}, { myId: 'self' }), 3);
});
