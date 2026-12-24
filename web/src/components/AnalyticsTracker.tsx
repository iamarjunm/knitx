"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseAnalytics } from "@/lib/firebase";

const VISITOR_STORAGE_KEY = "knitx_visitor_id";

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.trim().length >= 6) {
      return existing.trim();
    }
    const generated = `kx_v_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `kx_v_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function isIgnoredAnalyticsPath(path: string): boolean {
  return (
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/studio" ||
    path.startsWith("/studio/")
  );
}

function sendAnalyticsEvent(
  payload: Record<string, unknown>,
  preferBeacon: boolean
): void {
  if (typeof window === "undefined") return;
  const body = JSON.stringify(payload);

  if (
    preferBeacon &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    try {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon("/api/analytics", blob)) {
        return;
      }
    } catch {
      // Fall back to keepalive fetch below
    }
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

export default function AnalyticsTracker() {
  const pathname = usePathname() || "/";
  const { user } = useAuth();

  const visitorIdRef = useRef<string>("");
  const activePathRef = useRef<string | null>(null);
  const enteredAtRef = useRef<number>(0);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    if (typeof window === "undefined") return;
    visitorIdRef.current = getOrCreateVisitorId();
  }, []);

  const flushDuration = (preferBeacon: boolean) => {
    const trackedPath = activePathRef.current;
    const enteredAt = enteredAtRef.current;
    if (!trackedPath || !enteredAt || isIgnoredAnalyticsPath(trackedPath)) {
      return;
    }

    const elapsedSec = Math.round((Date.now() - enteredAt) / 1000);
    if (elapsedSec < 1) return;

    const clampedSec = Math.min(7200, Math.max(0, elapsedSec));
    const currentUser = userRef.current;
    const visitorId = visitorIdRef.current || getOrCreateVisitorId();

    enteredAtRef.current = Date.now();
    sendAnalyticsEvent(
      {
        type: "page_duration",
        visitorId,
        path: trackedPath,
        durationSec: clampedSec,
        ...(currentUser?.uid ? { userId: currentUser.uid } : {}),
        ...(currentUser?.email ? { userEmail: currentUser.email } : {}),
        ...(currentUser?.displayName ? { userName: currentUser.displayName } : {}),
      },
      preferBeacon
    );
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const normalized = pathname.split("?")[0] || "/";

    if (activePathRef.current && activePathRef.current !== normalized) {
      flushDuration(true);
    }

    if (isIgnoredAnalyticsPath(normalized)) {
      activePathRef.current = null;
      enteredAtRef.current = 0;
      return;
    }

    void getFirebaseAnalytics();

    const visitorId = visitorIdRef.current || getOrCreateVisitorId();
    visitorIdRef.current = visitorId;
    activePathRef.current = normalized;
    enteredAtRef.current = Date.now();

    const currentUser = userRef.current;
    sendAnalyticsEvent(
      {
        type: "page_view",
        visitorId,
        path: normalized,
        referrer: document.referrer || "",
        ...(currentUser?.uid ? { userId: currentUser.uid } : {}),
        ...(currentUser?.email ? { userEmail: currentUser.email } : {}),
        ...(currentUser?.displayName ? { userName: currentUser.displayName } : {}),
      },
      false
    );
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushDuration(true);
      } else if (activePathRef.current) {
        enteredAtRef.current = Date.now();
      }
    };

    const onBeforeUnload = () => {
      flushDuration(true);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("beforeunload", onBeforeUnload);
      flushDuration(true);
    };
  }, []);

  return null;
}
