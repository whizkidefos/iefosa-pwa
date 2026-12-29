import assert from 'node:assert/strict';
import test from 'node:test';
import { getServiceAccount } from '../lib/firebase/admin';

const account = { project_id: 'demo-portfolio', client_email: 'test@example.com', private_key: 'unit-test-not-a-real-key' };

test('server reads and admin writes cannot silently target different Firebase projects', () => {
  const oldAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64;
  const oldProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  try {
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 = JSON.stringify(account);
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'demo-other';
    assert.throws(getServiceAccount, /server and browser project IDs must match/);
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'demo-portfolio';
    assert.equal(getServiceAccount().projectId, 'demo-portfolio');
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 = JSON.stringify({ project_id: 'demo-portfolio' });
    assert.throws(getServiceAccount, /Incomplete/);
  } finally {
    if (oldAccount === undefined) delete process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64;
    else process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 = oldAccount;
    if (oldProject === undefined) delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    else process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = oldProject;
  }
});
