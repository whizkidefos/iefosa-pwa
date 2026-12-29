import { doc, serverTimestamp, type DocumentReference, type DocumentData } from 'firebase/firestore';
import { db } from './client';

export const publicContentRevisionRef = doc(db, 'publicContent', 'revision');

export function writePublicRevision(writer: { set(reference: DocumentReference, data: DocumentData): unknown }) {
  writer.set(publicContentRevisionRef, { revision: crypto.randomUUID(), updatedAt: serverTimestamp() });
}
