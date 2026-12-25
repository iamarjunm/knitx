"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  getFirebaseAuth,
  getGoogleProvider,
  isFirebaseConfigured,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "@/lib/firebase";
import type { AuthUser } from "@/lib/types";

const DEMO_USER_STORAGE_KEY = "knitx_demo_user_v1";

function formatFirebaseAuthError(err: unknown, fallback: string): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  switch (code) {
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups for this site and click Continue with Google again, or sign in with Email below.";
    case "auth/cancelled-popup-request":
      return "Another sign-in popup is already open. Please finish or close it and try again.";
    case "auth/popup-closed-by-user":
      return "Sign-in window closed before completing.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/user-not-found":
      return "No account found with this email address.";
    case "auth/wrong-password":
      return "Incorrect password. Please try again.";
    case "auth/email-already-in-use":
      return "An account already exists with this email. Try signing in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Console → Authentication.";
    case "auth/network-request-failed":
      return "Network error during sign-in. Check your connection and try again.";
    default:
      return err instanceof Error ? err.message : fallback;
  }
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isConfigured: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authNotice: string | null;
  clearAuthNotice: () => void;
  signInWithGoogle: () => Promise<AuthUser>;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthUser>;
  updateDisplayName: (name: string) => Promise<AuthUser>;
  sendPasswordReset: (email?: string) => Promise<void>;
  signInDemo: (name?: string, email?: string) => AuthUser;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadDemoUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.uid && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function recordLoginAnalytics(mapped: AuthUser): void {
  if (typeof window === "undefined") return;
  try {
    const visitorId =
      window.localStorage.getItem("knitx_visitor_id")?.trim() || mapped.uid;
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "login",
        visitorId,
        userId: mapped.uid,
        userEmail: mapped.email,
        userName: mapped.displayName,
        path: window.location.pathname || "/",
      }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Non-blocking login analytics
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const clearAuthNotice = useCallback(() => {
    if (noticeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setAuthNotice(null);
  }, []);

  const showAuthNotice = useCallback((message: string) => {
    if (noticeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(noticeTimerRef.current);
    }
    setAuthNotice(message);
    if (typeof window !== "undefined") {
      noticeTimerRef.current = window.setTimeout(() => {
        setAuthNotice(null);
        noticeTimerRef.current = null;
      }, 3500);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();

    if (!auth) {
      const demo = loadDemoUser();
      setUser(demo);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
        }
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName:
            firebaseUser.displayName ||
            firebaseUser.email?.split("@")[0] ||
            "KNITX Member",
          photoURL: firebaseUser.photoURL || undefined,
          isDemo: false,
        });
      } else {
        setUser(isFirebaseConfigured ? null : loadDemoUser());
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInDemo = useCallback(
    (name?: string, email?: string): AuthUser => {
      const cleanName = name?.trim() || "KNITX Member";
      const cleanEmail = email?.trim().toLowerCase() || "collector@knitx.in";
      const slug =
        cleanEmail.replace(/[^a-z0-9]/g, "").slice(0, 12) || "member";
      const demoUser: AuthUser = {
        uid: `demo_${slug}`,
        email: cleanEmail,
        displayName: cleanName,
        isDemo: true,
      };
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          DEMO_USER_STORAGE_KEY,
          JSON.stringify(demoUser)
        );
      }
      setUser(demoUser);
      setAuthModalOpen(false);
      showAuthNotice(`Signed in as ${demoUser.displayName}`);
      recordLoginAnalytics(demoUser);
      return demoUser;
    },
    [showAuthNotice]
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthUser> => {
    const auth = getFirebaseAuth();
    const provider = getGoogleProvider();
    if (!auth || !provider) {
      throw new Error(
        "Google sign-in is not active in preview mode. Use Demo Pass below to continue."
      );
    }
    try {
      // Keep signInWithPopup as the very first async call to preserve the browser user gesture
      const result = await signInWithPopup(auth, provider);
      const fbUser = result.user;
      const mapped: AuthUser = {
        uid: fbUser.uid,
        email: fbUser.email || "",
        displayName:
          fbUser.displayName || fbUser.email?.split("@")[0] || "KNITX Member",
        photoURL: fbUser.photoURL || undefined,
        isDemo: false,
      };
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      }
      setUser(mapped);
      setAuthModalOpen(false);
      showAuthNotice(`Signed in as ${mapped.displayName}`);
      recordLoginAnalytics(mapped);
      return mapped;
    } catch (err) {
      throw new Error(
        formatFirebaseAuthError(err, "Google sign-in could not be completed.")
      );
    }
  }, [showAuthNotice]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      const auth = getFirebaseAuth();
      if (!auth) {
        throw new Error(
          "Email sign-in is not active in preview mode. Use Demo Pass below to continue."
        );
      }
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const fbUser = result.user;
        const mapped: AuthUser = {
          uid: fbUser.uid,
          email: fbUser.email || email,
          displayName:
            fbUser.displayName || email.split("@")[0] || "KNITX Member",
          photoURL: fbUser.photoURL || undefined,
          isDemo: false,
        };
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
        }
        setUser(mapped);
        setAuthModalOpen(false);
        showAuthNotice(`Signed in as ${mapped.displayName}`);
        recordLoginAnalytics(mapped);
        return mapped;
      } catch (err) {
        throw new Error(
          formatFirebaseAuthError(err, "Sign-in could not be completed.")
        );
      }
    },
    [showAuthNotice]
  );

  const signUpWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<AuthUser> => {
      const auth = getFirebaseAuth();
      if (!auth) {
        throw new Error(
          "Email sign-in is not active in preview mode. Use Demo Pass below to continue."
        );
      }
      try {
        const result = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        if (name.trim()) {
          await updateProfile(result.user, { displayName: name.trim() });
        }
        const mapped: AuthUser = {
          uid: result.user.uid,
          email: result.user.email || email,
          displayName: name.trim() || email.split("@")[0] || "KNITX Member",
          photoURL: result.user.photoURL || undefined,
          isDemo: false,
        };
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
        }
        setUser(mapped);
        setAuthModalOpen(false);
        showAuthNotice(`Account created — welcome, ${mapped.displayName}`);
        recordLoginAnalytics(mapped);
        return mapped;
      } catch (err) {
        throw new Error(
          formatFirebaseAuthError(
            err,
            "Account creation could not be completed."
          )
        );
      }
    },
    [showAuthNotice]
  );

  const updateDisplayName = useCallback(
    async (nextName: string): Promise<AuthUser> => {
      const cleaned = nextName.trim();
      if (!cleaned) {
        throw new Error("Display name cannot be empty.");
      }
      if (!user) {
        throw new Error("Sign in to update your profile.");
      }
      const auth = getFirebaseAuth();
      if (auth?.currentUser && !user.isDemo) {
        await updateProfile(auth.currentUser, { displayName: cleaned });
      }
      const updated: AuthUser = { ...user, displayName: cleaned };
      if (updated.isDemo && typeof window !== "undefined") {
        window.localStorage.setItem(
          DEMO_USER_STORAGE_KEY,
          JSON.stringify(updated)
        );
      }
      setUser(updated);
      showAuthNotice(`Profile updated — ${cleaned}`);
      return updated;
    },
    [showAuthNotice, user]
  );

  const sendPasswordReset = useCallback(
    async (targetEmail?: string): Promise<void> => {
      const cleanEmail = (targetEmail ?? user?.email ?? "").trim();
      if (!cleanEmail) {
        throw new Error("Enter your email address first.");
      }
      const auth = getFirebaseAuth();
      if (!auth) {
        throw new Error(
          "Password reset emails are unavailable in preview mode."
        );
      }
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
      } catch (err) {
        throw new Error(
          formatFirebaseAuthError(
            err,
            "Could not send password reset email right now."
          )
        );
      }
    },
    [user?.email]
  );

  const logout = useCallback(async (): Promise<void> => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    }
    const auth = getFirebaseAuth();
    if (auth && auth.currentUser) {
      await signOut(auth);
    }
    setUser(null);
    showAuthNotice("Signed out");
  }, [showAuthNotice]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isConfigured: isFirebaseConfigured,
      authModalOpen,
      setAuthModalOpen,
      authNotice,
      clearAuthNotice,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      updateDisplayName,
      sendPasswordReset,
      signInDemo,
      logout,
    }),
    [
      user,
      loading,
      authModalOpen,
      authNotice,
      clearAuthNotice,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      updateDisplayName,
      sendPasswordReset,
      signInDemo,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
