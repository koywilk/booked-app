/**
 * Firebase initialization for BOOKED.
 *
 * Reads config from Vite env vars (VITE_FIREBASE_*).
 * See .env.example for the full list.
 *
 * Why this lives in lib/:
 *   - Single source of truth for the Firebase app instance.
 *   - Other modules (auth, firestore queries) import { db, auth } from here.
 *   - Easy to swap in emulator config later for local testing.
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Hot-reload-safe init — Vite re-runs modules on edit, getApps() prevents duplicates.
const app: FirebaseApp = getApps()[0] ?? initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export default app;
