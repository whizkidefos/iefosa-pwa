import { createHash } from 'node:crypto';
import { getAdminDb } from './firebase/admin';
import { contactRequestSchema } from './validation';

export class ContactError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export function nextQuotaCount(previous: { window?: number; count?: number } | undefined, window: number, max: number) {
  const count = previous?.window === window ? previous.count ?? 0 : 0;
  if (!Number.isSafeInteger(count) || count < 0 || count >= max) throw new ContactError('Too many messages. Please try again in 15 minutes.', 429);
  return count + 1;
}

export async function readContactRequest(request: Request) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw new ContactError('Expected a JSON request', 415);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ContactError('Missing request body', 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 24000) {
        await reader.cancel();
        throw new ContactError('Message is too large', 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ContactError('Invalid JSON', 400);
  }
  const result = contactRequestSchema.safeParse(body);
  if (!result.success) throw new ContactError('Enter a valid name, email and message (10–5000 characters)', 400);
  return result.data;
}

export async function verifyCaptcha(token?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') throw new ContactError('Contact form is temporarily unavailable. Please email me directly.', 503);
    return;
  }
  if (!token) throw new ContactError('Please complete the security check', 400);
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new ContactError('Security check unavailable. Please try again.', 503);
  const result = await response.json() as { success?: boolean; hostname?: string; action?: string };
  const hostname = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://iefosa.me').hostname;
  if (!result.success || result.action !== 'contact' || (process.env.NODE_ENV === 'production' && result.hostname !== hostname)) {
    throw new ContactError('Security check failed. Please try again.', 400);
  }
}

export async function saveContactMessage(data: { name: string; email: string; message: string }) {
  const db = getAdminDb();
  const now = Date.now();
  const window = Math.floor(now / (15 * 60 * 1000));
  const key = createHash('sha256').update(data.email).digest('hex');
  const quotas = [
    { ref: db.collection('contactLimits').doc(`email-${key}`), max: 3 },
    { ref: db.collection('contactLimits').doc('global'), max: 30 },
  ];
  const message = db.collection('messages').doc();
  await db.runTransaction(async (transaction) => {
    const snapshots = await transaction.getAll(...quotas.map((quota) => quota.ref));
    snapshots.forEach((snap, i) => {
      const previous = snap.data();
      const count = nextQuotaCount(previous, window, quotas[i].max);
      transaction.set(quotas[i].ref, { window, count, expiresAt: new Date(now + 24 * 60 * 60 * 1000) });
    });
    const timestamp = new Date(now).toISOString();
    transaction.set(message, { ...data, read: false, createdAt: timestamp, updatedAt: timestamp });
  });
  return message.id;
}
