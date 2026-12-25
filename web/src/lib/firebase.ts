import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import type { Analytics } from "firebase/analytics";
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
} from "firebase/auth";

const measurementId =
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim() || "";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || "",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || "",
  ...(measurementId ? { measurementId } : {}),
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let analyticsInstance: Analytics | null = null;
let analyticsInitPromise: Promise<Analytics | null> | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) {
    return null;
  }
  if (!appInstance) {
    appInstance =
      getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return appInstance;
}

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured || typeof window === "undefined") {
    return null;
  }
  if (!authInstance) {
    const app = getFirebaseApp();
    if (!app) return null;
    authInstance = getAuth(app);
    void setPersistence(authInstance, browserLocalPersistence).catch(
      () => undefined
    );
  }
  return authInstance;
}

let googleProviderInstance: GoogleAuthProvider | null = null;

export function getGoogleProvider(): GoogleAuthProvider | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (!googleProviderInstance) {
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.setCustomParameters({ prompt: "select_account" });
  }
  return googleProviderInstance;
}

export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (
    typeof window === "undefined" ||
    !isFirebaseConfigured ||
    !measurementId
  ) {
    return null;
  }
  if (analyticsInstance) {
    return analyticsInstance;
  }
  if (!analyticsInitPromise) {
    analyticsInitPromise = (async () => {
      try {
        const app = getFirebaseApp();
        if (!app) return null;
        const { getAnalytics, isSupported } = await import(
          "firebase/analytics"
        );
        if (!(await isSupported())) {
          return null;
        }
        analyticsInstance = getAnalytics(app);
        return analyticsInstance;
      } catch {
        return null;
      }
    })();
  }
  return analyticsInitPromise;
}

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
};
