import { readFileSync } from 'fs';
import { resolve } from 'path';
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

export function hasAdminConfiguration() {
  return !!(process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 || process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.FIRESTORE_EMULATOR_HOST);
}

function loadServiceAccount(): Record<string, unknown> {
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64;
  const filePath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

  if (base64) {
    try {
      return JSON.parse(base64);
    } catch {
      try {
        return JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
      } catch {
        if (!filePath) throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 is not valid JSON or base64.');
      }
    }
  }

  if (process.env.NODE_ENV !== 'production' && filePath) {
    const fullPath = resolve(process.cwd(), filePath);
    return JSON.parse(readFileSync(fullPath, 'utf8'));
  }

  throw new Error('Missing Firebase service account configuration.');
}

export function getServiceAccount() {
  const raw = loadServiceAccount() as { project_id: string; client_email: string; private_key: string };
  if (!raw.project_id || !raw.client_email || !raw.private_key) throw new Error('Incomplete Firebase service account configuration.');
  const browserProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (browserProjectId && raw.project_id !== browserProjectId) throw new Error('Firebase server and browser project IDs must match.');
  return { projectId: raw.project_id, clientEmail: raw.client_email, privateKey: raw.private_key };
}

function getAdminApp(): App {
  const existing = getApps().find((app) => app.name === 'portfolio-admin');
  if (existing) return existing;
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-portfolio' }, 'portfolio-admin');
  }
  return initializeApp({ credential: cert(getServiceAccount()) }, 'portfolio-admin');
}

export const getAdminDb = () => getFirestore(getAdminApp());
export const getAdminAuth = () => getAuth(getAdminApp());
