import assert from 'node:assert/strict';
import test from 'node:test';
import type { DocumentReference, DocumentData } from 'firebase/firestore';
import { writePublicRevision } from '../lib/firebase/content-revision';

test('revision writes contain only a fresh marker and server timestamp', () => {
  const writes: { path: string; data: DocumentData }[] = [];
  const writer = { set(reference: DocumentReference, data: DocumentData) { writes.push({ path: reference.path, data }); } };
  writePublicRevision(writer);
  writePublicRevision(writer);
  assert.equal(writes[0].path, 'publicContent/revision');
  assert.deepEqual(Object.keys(writes[0].data).sort(), ['revision', 'updatedAt']);
  assert.match(writes[0].data.revision, /^[a-f0-9-]{36}$/);
  assert.notEqual(writes[0].data.revision, writes[1].data.revision);
  assert.ok(writes[0].data.updatedAt);
});
