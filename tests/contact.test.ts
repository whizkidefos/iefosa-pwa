import assert from 'node:assert/strict';
import test from 'node:test';
import { ContactError, readContactRequest, verifyCaptcha, nextQuotaCount } from '../lib/contact';
import { POST } from '../app/api/contact/route';

test('durable quota counts roll over and reject exhausted or corrupt counters', () => {
  assert.equal(nextQuotaCount(undefined, 1, 3), 1);
  assert.equal(nextQuotaCount({ window: 1, count: 2 }, 1, 3), 3);
  assert.equal(nextQuotaCount({ window: 0, count: 99 }, 1, 3), 1);
  for (const count of [3, -1, NaN]) assert.throws(() => nextQuotaCount({ window: 1, count }, 1, 3), (error: unknown) => error instanceof ContactError && error.status === 429);
});

test('production CAPTCHA fails closed without a secret or for a different hostname', async () => {
  const originalEnv = process.env.NODE_ENV;
  const originalSecret = process.env.TURNSTILE_SECRET_KEY;
  const originalFetch = globalThis.fetch;
  Object.assign(process.env, { NODE_ENV: 'production' });
  delete process.env.TURNSTILE_SECRET_KEY;
  try {
    await assert.rejects(verifyCaptcha('token'), (error: unknown) => error instanceof ContactError && error.status === 503);
    process.env.TURNSTILE_SECRET_KEY = 'test-only';
    globalThis.fetch = async () => Response.json({ success: true, action: 'contact', hostname: 'invalid.example.com' });
    await assert.rejects(verifyCaptcha('token'), (error: unknown) => error instanceof ContactError && error.status === 400);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnv === undefined) Reflect.deleteProperty(process.env, 'NODE_ENV');
    else Object.assign(process.env, { NODE_ENV: originalEnv });
    if (originalSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = originalSecret;
  }
});

const payload = { name: 'Client', email: 'client@example.com', message: 'Please help with my project.' };
const request = (body: string, type = 'application/json') => new Request('http://localhost:3000/api/contact', { method: 'POST', headers: { 'Content-Type': type }, body });

test('contact parser validates types, malformed JSON and body size', async () => {
  assert.equal((await readContactRequest(request(JSON.stringify(payload)))).name, 'Client');
  for (const [body, type, status] of [['{}', 'text/plain', 415], ['{bad', 'application/json', 400], ['x'.repeat(24001), 'application/json', 413], ['{}', 'application/json', 400]] as const) {
    await assert.rejects(readContactRequest(request(body, type)), (error: unknown) => error instanceof ContactError && error.status === status);
  }
});

test('contact endpoint rejects cross-origin requests without contacting Firebase', async () => {
  const req = new Request('http://localhost:3000/api/contact', { method: 'POST', headers: { origin: 'https://invalid.example.com' }, body: '{}' });
  assert.equal((await POST(req)).status, 403);
});

test('honeypot submissions are ignored without contacting live services', async () => {
  const response = await POST(request(JSON.stringify({ ...payload, website: 'spam' })));
  assert.equal(response.status, 200);
});

test('CAPTCHA verifies the action and rejects invalid tokens', async () => {
  const originalFetch = globalThis.fetch;
  const originalSecret = process.env.TURNSTILE_SECRET_KEY;
  process.env.TURNSTILE_SECRET_KEY = 'test-only';
  try {
    globalThis.fetch = async () => Response.json({ success: true, action: 'wrong-action' });
    await assert.rejects(verifyCaptcha('token'), (error: unknown) => error instanceof ContactError && error.status === 400);
    globalThis.fetch = async () => Response.json({ success: true, action: 'contact', hostname: 'iefosa.me' });
    await verifyCaptcha('token');
    await assert.rejects(verifyCaptcha(), (error: unknown) => error instanceof ContactError && error.status === 400);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = originalSecret;
  }
});
