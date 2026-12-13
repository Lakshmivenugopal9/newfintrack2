import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const signOutFirebase = () => signOut(auth);
export { onAuthStateChanged, type FirebaseUser };

// ---------------------------------------------------------------------------
// In-memory session token (primary — survives React re-renders within a tab)
// ---------------------------------------------------------------------------
let inMemorySessionToken: string | null = null;

const SESSION_STORAGE_KEY = 'ft_session_token';

export function setInMemorySessionToken(token: string | null): void {
  inMemorySessionToken = token;
  try {
    if (token) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // sessionStorage unavailable (e.g. private browsing in some browsers) — no-op
  }
}

export function getInMemorySessionToken(): string | null {
  if (inMemorySessionToken) return inMemorySessionToken;
  // Restore from sessionStorage after a page reload (email/password users have no Firebase state)
  try {
    const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (stored) {
      inMemorySessionToken = stored;
      return stored;
    }
  } catch {
    // sessionStorage unavailable — fall through
  }
  return null;
}

// ---------------------------------------------------------------------------
// Authenticated fetch — attaches the right credential for every API call
// ---------------------------------------------------------------------------
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // 1. Prefer our custom HMAC session token (email/password and Google after first login)
  const sessionToken = getInMemorySessionToken();
  if (sessionToken) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  } else {
    // 2. Fallback: Firebase ID token (Google users whose tab was reloaded before we
    //    issued a custom session token, or first-ever Google login)
    await auth.authStateReady();
    const fbUser = auth.currentUser;
    if (fbUser) {
      const idToken = await fbUser.getIdToken();
      headers.set('Authorization', `Bearer ${idToken}`);
    }
  }

  return fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  });
}
