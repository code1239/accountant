"use client";

import { useEffect } from "react";
import { idleLogoutAction } from "@/app/[locale]/(app)/actions";
import { useRouter } from "@/i18n/navigation";
import { IDLE_TIMEOUT_SECONDS, KEEPALIVE_INTERVAL_MS } from "@/lib/idle";

const STORAGE_KEY = "accountant:lastActivity";
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;
const CHECK_EVERY_MS = 15_000;

function readShared(): number {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeShared(value: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    /* storage unavailable: this tab tracks activity on its own */
  }
}

/**
 * Signs the user out after IDLE_TIMEOUT_SECONDS without mouse/keyboard/touch activity.
 * Activity is shared between tabs via localStorage, so an active tab keeps the others alive.
 * While the user is active but not hitting the server (e.g. filling a long form), the session
 * cookie is refreshed every few minutes through Auth.js' session endpoint.
 */
export function IdleTimeout() {
  const router = useRouter();

  useEffect(() => {
    const timeoutMs = IDLE_TIMEOUT_SECONDS * 1000;
    let lastLocal = Date.now();
    let lastKeepalive = Date.now();
    let lastWrite = 0;
    let done = false;

    const lastActivity = () => Math.max(lastLocal, readShared());

    const goToLogin = (reason: "idle" | "expired") => {
      if (done) return;
      done = true;
      if (reason === "idle") {
        void idleLogoutAction();
      } else {
        router.replace({ pathname: "/login", query: { reason: "expired" } });
      }
    };

    const keepalive = async () => {
      lastKeepalive = Date.now();
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const session = res.ok ? await res.json() : null;
        if (!session?.user) goToLogin("expired");
      } catch {
        /* offline: try again on the next activity */
      }
    };

    const onActivity = () => {
      const now = Date.now();
      if (now - lastActivity() >= timeoutMs) return check();
      lastLocal = now;
      if (now - lastWrite > 5_000) {
        lastWrite = now;
        writeShared(now);
      }
      if (now - lastKeepalive >= KEEPALIVE_INTERVAL_MS) void keepalive();
    };

    const check = () => {
      if (Date.now() - lastActivity() >= timeoutMs) goToLogin("idle");
    };

    writeShared(lastLocal);
    for (const e of ACTIVITY_EVENTS) window.addEventListener(e, onActivity, { passive: true });
    // Timers are throttled in background tabs and stop during sleep, so also check on return.
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, CHECK_EVERY_MS);

    return () => {
      for (const e of ACTIVITY_EVENTS) window.removeEventListener(e, onActivity);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [router]);

  return null;
}
