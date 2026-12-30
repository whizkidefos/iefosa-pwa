import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as nodemailer from 'nodemailer';
import * as logger from 'firebase-functions/logger';
import { z } from 'zod';

initializeApp();
const db = getFirestore();

const REGION = 'us-central1';

const smtpHost = defineString('SMTP_HOST', { default: 'smtp.hostinger.com' });
const smtpPort = defineString('SMTP_PORT', { default: '465' });
const smtpUser = defineString('SMTP_USER', { default: 'me@iefosa.me' });
const smtpPass = defineSecret('SMTP_PASS');
const mailFrom = defineString('MAIL_FROM', { default: 'Efosa <me@iefosa.me>' });
const adminEmail = defineString('ADMIN_EMAIL', { default: 'me@iefosa.me' });
const siteUrl = defineString('SITE_URL', { default: 'https://iefosa.me' });

interface MailDoc {
  to?: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  from?: string;
  replyTo?: string;
  message?: {
    subject?: string;
    text?: string;
    html?: string;
  };
}

const now = () => new Date().toISOString();

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function buildTransport() {
  const port = Number(smtpPort.value() || '465');
  if (![465, 587].includes(port)) throw new Error('Use SMTP port 465 or 587.');
  return nodemailer.createTransport({
    host: smtpHost.value(),
    port,
    secure: port === 465,
    requireTLS: port === 587,
    tls: { minVersion: 'TLSv1.2' },
    auth: { user: smtpUser.value(), pass: smtpPass.value() },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 60000,
  });
}

async function enqueueMail(mail: MailDoc & Record<string, unknown>, id?: string) {
  const ref = id ? db.collection('mail').doc(id) : db.collection('mail').doc();
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists) return;
    transaction.set(ref, { ...mail, createdAt: now(), delivery: { state: 'PENDING', attempts: 0 } });
  });
  return ref;
}

/**
 * Delivers documents written to the `mail` collection — a self-managed
 * replacement for the deprecated firestore-send-email (Trigger Email) extension.
 */
export const processMailQueue = onDocumentCreated(
  {
    document: 'mail/{mailId}',
    region: REGION,
    secrets: [smtpPass],
    retry: true,
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const ref = snap.ref;
    const mail = snap.data() as MailDoc;
    const shouldSend = await db.runTransaction(async (transaction) => {
      const current = await transaction.get(ref);
      const delivery = current.get('delivery') as { state?: string; attempts?: number; startTime?: string } | undefined;
      if (delivery?.state === 'SUCCESS') return false;
      if ((delivery?.attempts || 0) >= 5) {
        transaction.update(ref, { 'delivery.state': 'ERROR', 'delivery.error': 'Retry limit reached', 'delivery.endTime': now() });
        return false;
      }
      if (delivery?.state === 'PROCESSING' && Date.now() - Date.parse(delivery.startTime || '') < 10 * 60 * 1000) {
        throw new Error('Delivery is already processing');
      }
      transaction.update(ref, { 'delivery.state': 'PROCESSING', 'delivery.attempts': (delivery?.attempts || 0) + 1, 'delivery.startTime': now() });
      return true;
    });
    if (!shouldSend) return;

    if (!mail.to || !mail.message?.subject || (!mail.message.text && !mail.message.html)) {
      await ref.update({
        'delivery.state': 'ERROR',
        'delivery.error': 'Missing to/subject/body',
        'delivery.endTime': now(),
      });
      logger.error('Invalid mail doc, not retrying', { mailId: ref.id });
      return;
    }

    try {
      const info = await buildTransport().sendMail({
        messageId: `<${ref.id}@${new URL(siteUrl.value()).hostname}>`,
        from: mail.from || mailFrom.value(),
        to: mail.to,
        cc: mail.cc,
        bcc: mail.bcc,
        replyTo: mail.replyTo,
        subject: mail.message.subject,
        text: mail.message.text,
        html: mail.message.html,
      });
      await ref.update({
        'delivery.state': 'SUCCESS',
        'delivery.info': {
          messageId: info.messageId,
          accepted: info.accepted,
          rejected: info.rejected,
        },
        'delivery.endTime': now(),
      });
      logger.info('Mail delivered', { mailId: ref.id });
    } catch (err) {
      logger.error('Mail delivery failed', { mailId: ref.id, err });
      await ref.update({
        'delivery.state': 'ERROR',
        'delivery.error': err instanceof Error ? err.message : String(err),
        'delivery.endTime': now(),
      });
      throw err;
    }
  }
);

/**
 * When a contact-form message lands in `messages`, queue a notification
 * email to the site owner and an acknowledgement to the visitor.
 */
export const onMessageCreated = onDocumentCreated(
  { document: 'messages/{messageId}', region: REGION, retry: true },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;
    const parsed = z.object({ name: z.string().trim().min(2).max(100), email: z.email().max(254), message: z.string().trim().min(10).max(5000) }).safeParse(data);
    if (!parsed.success) { logger.error('Invalid contact document', { messageId: event.params.messageId }); return; }
    const { name, email, message } = parsed.data;
    const safeName = escapeHtml(name || 'there');
    const safeEmail = escapeHtml(email || '');
    const safeMessage = escapeHtml(message || '').replace(/\n/g, '<br>');

    await enqueueMail({
      to: adminEmail.value(),
      replyTo: email,
      message: {
        subject: `New contact message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `
          <h2 style="font-family:sans-serif">New contact message</h2>
          <p style="font-family:sans-serif"><b>From:</b> ${safeName} &lt;${safeEmail}&gt;</p>
          <p style="font-family:sans-serif;white-space:pre-wrap">${safeMessage}</p>
          <p style="font-family:sans-serif"><a href="${siteUrl.value()}/admin">Open admin portal</a></p>
        `,
      },
    }, `message-${event.params.messageId}-owner`);

    await enqueueMail({
      to: email,
      message: {
        subject: 'Thanks for reaching out',
        text: `Hi ${name},\n\nThanks for your message — I've received it and will get back to you soon.\n\n— Efosa\n${siteUrl.value()}`,
        html: `
          <p style="font-family:sans-serif">Hi ${safeName},</p>
          <p style="font-family:sans-serif">Thanks for your message — I've received it and will get back to you soon.</p>
          <p style="font-family:sans-serif">— Efosa<br><a href="${siteUrl.value()}">${siteUrl.value()}</a></p>
        `,
      },
    }, `message-${event.params.messageId}-visitor`);
  }
);

/**
 * Admin-only callable to send a reply email (queued through `mail` so
 * delivery is tracked). Optionally flags the source message as replied.
 */
export const sendMail = onCall({ region: REGION, enforceAppCheck: false }, async (request) => {
  if (request.auth?.token?.admin !== true) {
    throw new HttpsError('permission-denied', 'Admin access required.');
  }
  const parsed = z.object({
    to: z.email().max(254),
    subject: z.string().trim().min(1).max(200).regex(/^[^\r\n]+$/),
    text: z.string().trim().max(20000).optional(),
    html: z.string().max(60000).optional(),
    replyTo: z.email().max(254).optional(),
    messageId: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/).optional(),
    requestId: z.uuid(),
  }).refine((data) => !!(data.text || data.html)).safeParse(request.data);
  if (!parsed.success) throw new HttpsError('invalid-argument', 'Enter a valid recipient, subject and body.');
  const { to, subject, text, html, replyTo, messageId, requestId } = parsed.data;
  const mail: MailDoc = { to, message: { subject, ...(text ? { text } : {}), ...(html ? { html } : {}) }, ...(replyTo ? { replyTo } : {}) };
  const ref = await enqueueMail({ ...mail, adminUid: request.auth.uid }, `reply-${request.auth.uid}-${requestId}`);
  if (messageId) await db.collection('messages').doc(messageId).update({ replied: true, updatedAt: now() });
  return { mailId: ref.id };
});

export const recordReaction = onCall({ region: REGION, enforceAppCheck: false }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in anonymously to react.');
  const parsed = z.object({
    postId: z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    action: z.enum(['view', 'like', 'bookmark', 'share']),
    active: z.boolean().optional(),
  }).safeParse(request.data);
  if (!parsed.success) throw new HttpsError('invalid-argument', 'Invalid reaction.');
  const { postId, action, active } = parsed.data;
  const post = await db.collection('posts').where('slug', '==', postId).where('published', '==', true).limit(1).get();
  if (post.empty) throw new HttpsError('not-found', 'Post not found.');
  const aggregate = db.collection('postReactions').doc(postId);
  const visitor = aggregate.collection('visitors').doc(request.auth.uid);
  return db.runTransaction(async (transaction) => {
    const [summary, previous] = await transaction.getAll(aggregate, visitor);
    const counts = { likes: 0, bookmarks: 0, views: 0, shares: 0, ...summary.data() } as { likes: number; bookmarks: number; views: number; shares: number };
    const state = { like: false, bookmark: false, view: false, share: false, ...previous.data() } as Record<'like' | 'bookmark' | 'view' | 'share', boolean>;
    const desired = action === 'view' || action === 'share' ? true : active;
    if (desired === undefined) throw new HttpsError('invalid-argument', 'Specify the desired reaction state.');
    if (state[action] !== desired) {
      const key = ({ view: 'views', like: 'likes', bookmark: 'bookmarks', share: 'shares' } as const)[action];
      counts[key] = Math.max(0, counts[key] + (desired ? 1 : -1));
      state[action] = desired;
      transaction.set(aggregate, counts);
      transaction.set(visitor, state);
    }
    return { ...counts, liked: state.like, bookmarked: state.bookmark };
  });
});
