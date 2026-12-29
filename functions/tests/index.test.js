const assert = require('node:assert/strict');
const test = require('node:test');
const { sendMail, recordReaction } = require('../lib/index');

const hasCode = (code) => (error) => !!error && typeof error === 'object' && error.code === code;

test('mail callable refuses unauthenticated and non-admin callers before accessing services', async () => {
  await assert.rejects(sendMail.run({ data: {} }), hasCode('permission-denied'));
  await assert.rejects(sendMail.run({ data: {}, auth: { uid: 'unit-test', token: { admin: false } } }), hasCode('permission-denied'));
});

test('mail callable rejects malformed input before creating outbox documents', async () => {
  await assert.rejects(sendMail.run({ data: { to: 'bad', subject: '\r\nInjected', requestId: 'bad' }, auth: { uid: 'unit-test', token: { admin: true } } }), hasCode('invalid-argument'));
});

test('reaction callable requires authentication and validates post identifiers', async () => {
  await assert.rejects(recordReaction.run({ data: {} }), hasCode('unauthenticated'));
  await assert.rejects(recordReaction.run({ data: { postId: '../private', action: 'view' }, auth: { uid: 'unit-test', token: {} } }), hasCode('invalid-argument'));
});
