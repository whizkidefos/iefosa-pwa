import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { provisionSuperuser } from '../scripts/create-superuser.js';

function fixture(existing: { uid: string; emailVerified?: boolean; disabled?: boolean; customClaims?: Record<string, unknown> } | null = null) {
  const writes: { kind: string; data: unknown }[] = [];
  const auth = {
    async getUserByEmail() { if (existing) return existing; throw Object.assign(new Error('Missing'), { code: 'auth/user-not-found' }); },
    async createUser(data: unknown) { writes.push({ kind: 'create', data }); return { uid: 'new-user' }; },
    async setCustomUserClaims(uid: string, claims: unknown) { writes.push({ kind: 'claims', data: { uid, claims } }); },
  };
  const db = { collection: () => ({ doc: () => ({ get: async () => ({ exists: !!existing }), set: async (data: unknown) => { writes.push({ kind: 'profile', data }); } }) }) };
  return { writes, args: { auth, db, email: 'owner@example.com', projectId: 'demo-portfolio', expectedProjectId: 'demo-portfolio', getPassword: async () => 'test-only-long-password' } };
}

test('CLI refuses non-interactive execution and never prints credentials', () => {
  const result = spawnSync(process.execPath, ['scripts/create-superuser.js', '--project', 'demo-portfolio', '--email', 'owner@example.com'], {
    cwd: path.resolve(import.meta.dirname, '..'),
    encoding: 'utf8',
    env: { ...process.env, FIREBASE_SERVICE_ACCOUNT_KEY_BASE64: JSON.stringify({ project_id: 'demo-portfolio', private_key: 'sentinel-never-log' }), SUPERUSER_INITIAL_PASSWORD: 'sentinel-password-never-log' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /interactive terminal/);
  assert.doesNotMatch(result.stdout + result.stderr, /sentinel/);
});

test('provisioning refuses a mismatched project before making changes', async () => {
  const { writes, args } = fixture();
  await assert.rejects(provisionSuperuser({ ...args, expectedProjectId: 'wrong-project' }), /does not match/);
  assert.deepEqual(writes, []);
});

test('provisioning refuses weak initial passwords without creating an account', async () => {
  const { writes, args } = fixture();
  await assert.rejects(provisionSuperuser({ ...args, getPassword: async () => 'short' }), /16–128/);
  assert.deepEqual(writes, []);
});

test('new superuser receives the admin claim after its profile is written', async () => {
  const { writes, args } = fixture();
  const result = await provisionSuperuser(args);
  assert.equal(result.created, true);
  assert.deepEqual(writes.map((write) => write.kind), ['create', 'profile', 'claims']);
  assert.deepEqual(writes[2].data, { uid: 'new-user', claims: { admin: true } });
  assert.ok(!('password' in result));
});

test('existing verified users keep their claims and do not have passwords reset', async () => {
  const { writes, args } = fixture({ uid: 'owner', emailVerified: true, customClaims: { editor: true } });
  await provisionSuperuser(args);
  assert.deepEqual(writes.map((write) => write.kind), ['profile', 'claims']);
  assert.deepEqual(writes[1].data, { uid: 'owner', claims: { editor: true, admin: true } });
  assert.ok(!('createdAt' in (writes[0].data as Record<string, unknown>)));
});

test('disabled or unverified existing accounts cannot gain admin access', async () => {
  for (const user of [{ uid: 'owner', disabled: true }, { uid: 'owner', emailVerified: false }]) {
    const { writes, args } = fixture(user);
    await assert.rejects(provisionSuperuser(args), /disabled|Verify/);
    assert.deepEqual(writes, []);
  }
});
