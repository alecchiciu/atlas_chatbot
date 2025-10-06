import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

let app;

function readJsonMaybeBase64(value) {
  try {
    const trimmed = (value || '').trim();
    if (!trimmed) return undefined;
    const maybeDecoded = /^[A-Za-z0-9+/=]+$/.test(trimmed.replace(/\s+/g, ''))
      ? Buffer.from(trimmed, 'base64').toString('utf8')
      : trimmed;
    return JSON.parse(maybeDecoded);
  } catch {
    return undefined;
  }
}

function loadServiceAccount() {
  // 1) Full JSON provided via env (plain or base64)
  const jsonFromEnv = readJsonMaybeBase64(process.env.FIREBASE_ADMIN_JSON);
  if (jsonFromEnv) return jsonFromEnv;

  // 2) Path to JSON via env
  const jsonPath = process.env.FIREBASE_ADMIN_CREDENTIALS_PATH;
  if (jsonPath && fs.existsSync(jsonPath)) {
    try { return JSON.parse(fs.readFileSync(jsonPath, 'utf8')); } catch {}
  }

  // 3) Local default file backend/auth/serviceAccount.json
  const defaultPath = path.join(path.dirname(new URL(import.meta.url).pathname), 'serviceAccount.json');
  if (fs.existsSync(defaultPath)) {
    try { return JSON.parse(fs.readFileSync(defaultPath, 'utf8')); } catch {}
  }

  // 4) Individual env vars fallback
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (projectId && clientEmail && privateKey) {
    return { project_id: projectId, client_email: clientEmail, private_key: privateKey }; 
  }
  return undefined;
}

export function getAdminApp() {
  if (app) return app;
  if (admin.apps.length) {
    app = admin.app();
    return app;
  }

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    console.warn('Firebase Admin credentials not configured. Set FIREBASE_ADMIN_JSON, FIREBASE_ADMIN_CREDENTIALS_PATH, provide backend/auth/serviceAccount.json, or env vars.');
    return undefined;
  }

  app = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: serviceAccount.project_id,
      clientEmail: serviceAccount.client_email,
      privateKey: serviceAccount.private_key,
    }),
  });
  return app;
}

export async function verifyIdToken(idToken) {
  const adminApp = getAdminApp();
  if (!adminApp) throw new Error('Firebase Admin not configured');
  return admin.auth().verifyIdToken(idToken);
}

