const { z } = require('zod');

class ProvisioningError extends Error {}

async function provisionSuperuser({ auth, db, email, projectId, expectedProjectId, getPassword }) {
  if (!expectedProjectId || projectId !== expectedProjectId) throw new ProvisioningError('The service account project does not match --project. No account was changed.');
  const parsed = z.string().trim().toLowerCase().pipe(z.email()).safeParse(email);
  if (!parsed.success) throw new ProvisioningError('Provide a valid superuser email address.');
  email = parsed.data;
  let user;
  let created = false;
  try {
    user = await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    const password = await getPassword();
    if (typeof password !== 'string' || password.length < 16 || password.length > 128) throw new ProvisioningError('Use an initial password of 16–128 characters.');
    user = await auth.createUser({ email, password });
    created = true;
  }
  if (user.disabled) throw new ProvisioningError('This account is disabled. Review it in Firebase before granting access.');
  if (!created && !user.emailVerified && user.customClaims?.admin !== true) throw new ProvisioningError('Verify the existing account’s email before granting admin access.');
  const profile = db.collection('users').doc(user.uid);
  const existing = await profile.get();
  const timestamp = new Date().toISOString();
  await profile.set({ email, role: 'admin', ...(!existing.exists ? { createdAt: timestamp } : {}), updatedAt: timestamp }, { merge: true });
  await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });
  return { uid: user.uid, email, projectId, created };
}

async function prompt(question, hidden = false) {
  const { createInterface } = require('node:readline/promises');
  const { Writable } = require('node:stream');
  const output = new Writable({ write(chunk, encoding, callback) { if (!hidden) process.stdout.write(chunk, encoding); callback(); } });
  const reader = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
  if (hidden) process.stdout.write(question);
  try { return await reader.question(hidden ? '' : question); }
  finally { reader.close(); if (hidden) process.stdout.write('\n'); }
}

function loadServiceAccount() {
  const value = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64;
  if (value) {
    try { return JSON.parse(value); }
    catch {
      try { return JSON.parse(Buffer.from(value, 'base64').toString('utf8')); }
      catch { throw new ProvisioningError('Invalid service-account JSON/base64.'); }
    }
  }
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const fs = require('node:fs');
    const path = require('node:path');
    return JSON.parse(fs.readFileSync(path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH), 'utf8'));
  }
  throw new ProvisioningError('Set FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 or FIREBASE_SERVICE_ACCOUNT_PATH locally.');
}

async function main() {
  require('dotenv').config({ path: ['.env.local', '.env'], quiet: true });
  const { parseArgs } = require('node:util');
  const { values } = parseArgs({ options: { project: { type: 'string' }, email: { type: 'string' } } });
  if (!values.project) throw new ProvisioningError('Pass the intended Firebase project explicitly: npm run admin:create -- --project iefosa');
  const account = loadServiceAccount();
  if (account.project_id !== values.project) throw new ProvisioningError('The service account project does not match --project.');
  const email = values.email || process.env.SUPERUSER_EMAIL;
  if (!email || !z.email().safeParse(email.trim()).success) throw new ProvisioningError('Set SUPERUSER_EMAIL locally or pass --email.');
  if (!process.stdin.isTTY) throw new ProvisioningError('Run provisioning in an interactive terminal to confirm the target project.');
  console.log(`Target project: ${values.project}\nSuperuser: ${email}`);
  if ((await prompt('Type the project ID to confirm provisioning: ')).trim() !== values.project) throw new ProvisioningError('Provisioning cancelled.');
  const { initializeApp, cert } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  const { getFirestore } = require('firebase-admin/firestore');
  const app = initializeApp({ credential: cert(account) }, 'superuser-provisioning');
  const result = await provisionSuperuser({ auth: getAuth(app), db: getFirestore(app), email, projectId: account.project_id, expectedProjectId: values.project, getPassword: () => process.env.SUPERUSER_INITIAL_PASSWORD || prompt('Initial password (16–128 characters, hidden): ', true) });
  console.log(`Admin access ready for ${result.email} in ${result.projectId}. Sign out and sign in again to refresh the admin claim.`);
}

module.exports = { provisionSuperuser, ProvisioningError };

if (require.main === module) main().catch((error) => {
  console.error(error instanceof ProvisioningError ? error.message : `Provisioning failed (${error.code || 'configuration-error'}). Review Firebase configuration and permissions.`);
  process.exitCode = 1;
});
