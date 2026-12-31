"use client";

import { useEffect, useSyncExternalStore } from "react";
import { FirebaseError, getApps, initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  initializeAuth,
  inMemoryPersistence,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  type Auth,
  type UserCredential,
} from "firebase/auth";
import type { CurrentUser } from "@/lib/session";

type Session = { user: CurrentUser } | null;
type AuthError = { status: number; code?: string; message: string };
type Result = { data: Session; error: null } | { data: null; error: AuthError };

let auth: Auth | undefined;

// Firebase only proves who the visitor is. The session itself is the httpOnly
// cookie set by /api/auth/session, so nothing is kept in browser storage.
function clientAuth(): Auth {
  if (!auth) {
    const app =
      getApps()[0] ??
      initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
    auth = initializeAuth(app, {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
    const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
    if (emulator) connectAuthEmulator(auth, `http://${emulator}`, { disableWarnings: true });
  }
  return auth;
}

const ERRORS: Record<string, [status: number, message: string]> = {
  "auth/invalid-credential": [401, "Incorrect email or password."],
  "auth/wrong-password": [401, "Incorrect email or password."],
  "auth/user-not-found": [401, "Incorrect email or password."],
  "auth/invalid-email": [401, "Enter a valid email address."],
  "auth/user-disabled": [403, "This account has been disabled."],
  "auth/too-many-requests": [429, "Too many attempts. Please wait a few minutes and try again."],
  "auth/email-already-in-use": [409, "An account with this email already exists. Please sign in."],
  "auth/weak-password": [400, "Choose a stronger password."],
  "auth/password-does-not-meet-requirements": [400, "Choose a stronger password."],
  "auth/popup-closed-by-user": [0, "Sign-in was cancelled."],
  "auth/cancelled-popup-request": [0, "Sign-in was cancelled."],
  "auth/popup-blocked": [400, "Your browser blocked the sign-in window. Allow pop-ups and try again."],
  "auth/network-request-failed": [503, "Couldn't reach the server. Check your connection and try again."],
};

class SessionError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function attempt(fn: () => Promise<Session>): Promise<Result> {
  try {
    return { data: await fn(), error: null };
  } catch (err) {
    if (err instanceof SessionError) return { data: null, error: { status: err.status, message: err.message } };
    const code = err instanceof FirebaseError ? err.code : undefined;
    const known = code ? ERRORS[code] : undefined;
    if (!known) console.error("auth failed", err);
    const [status, message] = known ?? [500, "Something went wrong. Please try again."];
    return { data: null, error: { status, code, message } };
  }
}

// --- session store shared by every useSession() ---
type State = { data: Session; isPending: boolean };
const INITIAL: State = { data: null, isPending: true };
let state = INITIAL;
let loading = false;
const listeners = new Set<() => void>();

function setSession(data: Session) {
  state = { data, isPending: false };
  listeners.forEach((l) => l());
}

async function loadSession() {
  if (loading) return;
  loading = true;
  const before = state;
  let data: Session = null;
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    if (res.ok) data = await res.json();
  } catch (err) {
    console.error("session check failed", err);
  }
  loading = false;
  // A sign-in or sign-out that finished meanwhile is newer than this answer.
  if (state === before) setSession(data);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function useSession(): State {
  useEffect(() => {
    if (state.isPending) void loadSession();
  }, []);
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}

async function startSession(
  cred: UserCredential,
  extra: { name?: string; phone?: string; remember?: boolean } = {}
): Promise<Session> {
  const idToken = await cred.user.getIdToken();
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken, ...extra }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    // Don't leave behind a Firebase account that can never be used here.
    if ((res.status === 409 || res.status === 403) && getAdditionalUserInfo(cred)?.isNewUser) {
      await cred.user.delete().catch(() => {});
    }
    throw new SessionError(res.status, body?.message ?? "Something went wrong. Please try again.");
  }
  setSession(body);
  return body;
}

export const authClient = {
  useSession,

  signIn: {
    email: ({ email, password, rememberMe }: { email: string; password: string; rememberMe?: boolean }) =>
      attempt(async () =>
        startSession(await signInWithEmailAndPassword(clientAuth(), email, password), { remember: rememberMe })
      ),
    google: ({ rememberMe, loginHint }: { rememberMe?: boolean; loginHint?: string } = {}) =>
      attempt(async () => {
        const provider = new GoogleAuthProvider();
        // Always let people pick the account instead of silently reusing the last one.
        provider.setCustomParameters({ prompt: "select_account", ...(loginHint ? { login_hint: loginHint } : {}) });
        return startSession(await signInWithPopup(clientAuth(), provider), { remember: rememberMe });
      }),
  },

  signUp: {
    email: ({ name, email, password, phone }: { name: string; email: string; password: string; phone?: string }) =>
      attempt(async () =>
        startSession(await createUserWithEmailAndPassword(clientAuth(), email, password), { name, phone })
      ),
  },

  /** Emails a link to set a new password. Never reveals whether the address has an account. */
  sendPasswordReset: (email: string) =>
    attempt(async () => {
      try {
        await sendPasswordResetEmail(clientAuth(), email, { url: `${window.location.origin}/login` });
      } catch (err) {
        if (!(err instanceof FirebaseError && err.code === "auth/user-not-found")) throw err;
      }
      return null;
    }),

  signOut: () =>
    attempt(async () => {
      const res = await fetch("/api/auth/session", { method: "DELETE" });
      if (!res.ok) throw new SessionError(res.status, "Couldn't sign out. Please try again.");
      await clientAuth().signOut();
      setSession(null);
      return null;
    }),
};
