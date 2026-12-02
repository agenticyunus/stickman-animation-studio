import { initializeApp, getApps, deleteApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { StickmanStyleId } from '@shared/stickman';
import { UserProfile, UserRole } from './types';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const app = isFirebaseConfigured
  ? getApps()[0] || initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export async function loginWithEmail(email: string, password: string) {
  if (!auth) throw new Error('Firebase is not configured yet.');
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function logoutSession() {
  if (!auth) return;
  await signOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export interface CreateUserAccountPayload {
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
  allowedStyles: StickmanStyleId[];
  maxDurationSec: number;
  dailyQuota: number;
  allowAiModels: boolean;
  createdByUid: string;
}

/**
 * Admin-only account creation: uses a secondary isolated Firebase App instance
 * so creating a new user does NOT sign out the currently logged-in Admin.
 */
export async function adminCreateUserAccount(payload: CreateUserAccountPayload): Promise<UserProfile> {
  if (!db || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const secondaryName = `AdminCreator_${Date.now()}`;
  const secondaryApp = initializeApp(firebaseConfig, secondaryName);
  const secondaryAuth = getAuth(secondaryApp);

  try {
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      payload.email.trim(),
      payload.password
    );
    const uid = cred.user.uid;
    const profile: UserProfile = {
      uid,
      email: payload.email.trim().toLowerCase(),
      displayName: payload.displayName.trim() || payload.email.split('@')[0],
      role: payload.role,
      active: true,
      allowedStyles: payload.allowedStyles,
      maxDurationSec: payload.maxDurationSec,
      dailyQuota: payload.dailyQuota,
      allowAiModels: payload.allowAiModels,
      createdAt: new Date().toISOString(),
      createdBy: payload.createdByUid,
    };
    await setDoc(doc(db, 'users', uid), profile);
    await signOut(secondaryAuth);
    return profile;
  } finally {
    await deleteApp(secondaryApp);
  }
}
