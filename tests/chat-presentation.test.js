import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveChatSenderName } from '../src/chat-presentation.js';

test('chat prefers the authoritative sender name and refreshes the name cache', () => {
  const names = new Map();
  const label = resolveChatSenderName({ sender: 'id-a', senderName: 'Người thử A', text: 'Chào' }, {
    myId: 'id-b', myName: 'Người thử B', names,
  });

  assert.equal(label, 'Người thử A');
  assert.equal(names.get('id-a'), 'Người thử A');
});

test('chat uses a cached or stable fallback name for older room messages', () => {
  const names = new Map([['id-a', 'Người thử A']]);
  assert.equal(resolveChatSenderName({ sender: 'id-a' }, { myId: 'id-b', myName: '', names }), 'Người thử A');
  assert.equal(resolveChatSenderName({ sender: 'a1b2' }, { myId: 'id-b', myName: '', names }), 'Thí chủ A1B2');
});

test('chat labels own messages with the authoritative name', () => {
  assert.equal(resolveChatSenderName({ sender: 'id-a', senderName: 'Tên mới' }, {
    myId: 'id-a', myName: 'Tên cũ', names: new Map(),
  }), 'Tên mới (mình)');
});
