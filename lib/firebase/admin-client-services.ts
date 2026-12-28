import {
  collection,
  query,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  orderBy,
  where,
  limit,
  runTransaction,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, storage, functions } from './client';
import { Post, Project, Message, MailDoc } from '@/lib/types';
import { postSchema, projectSchema } from '@/lib/validation';

const postsCol = collection(db, 'posts');
const projectsCol = collection(db, 'projects');
const messagesCol = collection(db, 'messages');
const mailCol = collection(db, 'mail');

const now = () => new Date().toISOString();

// Posts
export async function getAdminPosts(): Promise<Post[]> {
  const snap = await getDocs(query(postsCol, orderBy('date', 'desc')));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Post));
}

export async function createAdminPost(data: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>) {
  const parsed = postSchema.parse(data);
  const existing = await getDocs(query(postsCol, where('slug', '==', parsed.slug), limit(1)));
  if (!existing.empty) throw new Error('A post with this slug already exists');
  const postRef = doc(postsCol, parsed.slug);
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(postRef);
    if (existing.exists()) throw new Error('A post with this slug already exists');
    const timestamp = now();
    transaction.set(postRef, { ...parsed, createdAt: timestamp, updatedAt: timestamp });
  });
  return postRef.id;
}

export async function updateAdminPost(id: string, data: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>) {
  const parsed = postSchema.parse(data);
  const postRef = doc(postsCol, id);
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(postRef);
    if (!existing.exists()) throw new Error('This post no longer exists');
    if (existing.data().slug !== parsed.slug) throw new Error('Published URLs are stable: create a new post to use a different slug');
    transaction.update(postRef, { ...parsed, updatedAt: now() });
  });
}

export async function deleteAdminPost(id: string) {
  await deleteDoc(doc(postsCol, id));
}

// Projects
export async function getAdminProjects(): Promise<Project[]> {
  const snap = await getDocs(query(projectsCol, orderBy('order', 'asc')));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Project));
}

export async function createAdminProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) {
  const parsed = projectSchema.parse(data);
  const ref = await addDoc(projectsCol, { ...parsed, createdAt: now(), updatedAt: now() });
  return ref.id;
}

export async function updateAdminProject(id: string, data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) {
  await updateDoc(doc(projectsCol, id), { ...projectSchema.parse(data), updatedAt: now() });
}

export async function deleteAdminProject(id: string) {
  await deleteDoc(doc(projectsCol, id));
}

// Messages
export async function getAdminMessages(): Promise<Message[]> {
  const snap = await getDocs(query(messagesCol, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as Message));
}

export async function markAdminMessageRead(id: string) {
  await updateDoc(doc(messagesCol, id), { read: true, updatedAt: now() });
}

export async function deleteAdminMessage(id: string) {
  await deleteDoc(doc(messagesCol, id));
}

// Mail log
export async function getAdminMail(): Promise<MailDoc[]> {
  const snap = await getDocs(query(mailCol, orderBy('createdAt', 'desc'), limit(100)));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as MailDoc));
}

interface SendReplyData {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  messageId?: string;
  requestId: string;
}

// Admin reply — routed through the sendMail callable so delivery is tracked
export async function sendReply(data: SendReplyData) {
  const callable = httpsCallable<SendReplyData, { mailId: string }>(functions, 'sendMail');
  const res = await callable(data);
  return res.data;
}

export async function uploadImage(file: File, folder = 'images'): Promise<string> {
  const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' };
  const extension = extensions[file.type];
  if (!extension || file.size > 5 * 1024 * 1024) throw new Error('Choose a JPEG, PNG, WebP, AVIF or GIF image under 5 MB');
  if (!['images', 'posts', 'projects'].includes(folder)) throw new Error('Invalid upload folder');
  const storageRef = ref(storage, `${folder}/${crypto.randomUUID()}.${extension}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
