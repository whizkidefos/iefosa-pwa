import assert from 'node:assert/strict';
import test from 'node:test';
import { sendMail, recordReaction } from '../functions/src/index';

const hasCode = (code: string) => (error: unknown) => !!error && typeof error === 'object' && 'code' in error && error.code === code;

test('mail callable refuses unauthenticated and non-admin callers before accessing services', async () => {
  await assert.rejects(sendMail.run({ data: {} } as unknown as Parameters<typeof sendMail.run>[0]), hasCode('permission-denied'));
  await assert.rejects(sendMail.run({ data: {}, auth: { uid: 'unit-test', token: { admin: false } } } as unknown as Parameters<typeof sendMail.run>[0]), hasCode('permission-denied'));
});

test('mail callable rejects malformed input before creating outbox documents', async () => {
  await assert.rejects(sendMail.run({ data: { to: 'bad', subject: '\r\nInjected', requestId: 'bad' }, auth: { uid: 'unit-test', token: { admin: true } } } as unknown as Parameters<typeof sendMail.run>[0]), hasCode('invalid-argument'));
});

test('reaction callable requires authentication and validates post identifiers', async () => {
  await assert.rejects(recordReaction.run({ data: {} } as unknown as Parameters<typeof recordReaction.run>[0]), hasCode('unauthenticated'));
  await assert.rejects(recordReaction.run({ data: { postId: '../private', action: 'view' }, auth: { uid: 'unit-test', token: {} } } as unknown as Parameters<typeof recordReaction.run>[0]), hasCode('invalid-argument'));
});
