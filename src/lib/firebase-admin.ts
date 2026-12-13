import { cert, initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json';

function buildCredential() {
  const raw = process.env['FIREBASE_SERVICE_ACCOUNT_JSON'];
  if (raw) {
    try {
      return cert(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', e);
    }
  }
  // Fallback: Application Default Credentials (works inside Google Cloud / Cloud Run).
  // On Vercel without the env var set, verifyIdToken will throw — set the variable to fix it.
  return undefined;
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      credential: buildCredential(),
      projectId: firebaseConfig.projectId,
    });

export const adminAuth = getAuth(adminApp);
