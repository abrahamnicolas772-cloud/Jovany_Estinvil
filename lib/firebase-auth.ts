"use client";

export type FirebaseClientUser = { uid: string; email: string; displayName: string; emailVerified: boolean };
type FirebaseUser = { uid: string; email: string | null; displayName: string | null; emailVerified: boolean };
type FirebaseCredential = { user: FirebaseUser };
type FirebaseProvider = { providerId: string };

export type FirebaseBrowserApi = {
  auth: unknown;
  createUserWithEmailAndPassword: (auth: unknown, email: string, password: string) => Promise<FirebaseCredential>;
  signInWithEmailAndPassword: (auth: unknown, email: string, password: string) => Promise<FirebaseCredential>;
  sendEmailVerification: (user: FirebaseUser) => Promise<void>;
  sendPasswordResetEmail: (auth: unknown, email: string) => Promise<void>;
  updateProfile: (user: FirebaseUser, profile: { displayName: string }) => Promise<void>;
  signOut: (auth: unknown) => Promise<void>;
  signInWithPopup: (auth: unknown, provider: FirebaseProvider) => Promise<FirebaseCredential>;
  GoogleAuthProvider: new () => FirebaseProvider;
  OAuthProvider: new (providerId: string) => FirebaseProvider;
  onAuthStateChanged: (auth: unknown, callback: (user: FirebaseUser | null) => void) => () => void;
};

declare global {
  interface Window { jgeFirebase?: FirebaseBrowserApi; jgeFirebaseError?: string }
}

export function isFirebaseConfigured() { return Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY); }

export function firebaseReady(): Promise<FirebaseBrowserApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("Firebase Authentication is only available in the browser."));
  if (window.jgeFirebase) return Promise.resolve(window.jgeFirebase);
  if (window.jgeFirebaseError) return Promise.reject(new Error(window.jgeFirebaseError));
  return new Promise((resolve, reject) => {
    const ready = () => {
      clearTimeout(timer);
      window.removeEventListener("jge:firebase-ready", ready);
      if (window.jgeFirebase) resolve(window.jgeFirebase);
      else reject(new Error(window.jgeFirebaseError || "Firebase Authentication could not load."));
    };
    const timer = window.setTimeout(() => {
      window.removeEventListener("jge:firebase-ready", ready);
      reject(new Error("Firebase Authentication is taking too long to load. Check your connection and try again."));
    }, 12000);
    window.addEventListener("jge:firebase-ready", ready, { once: true });
  });
}

function friendlyFirebaseError(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "An account already uses this email. Try logging in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/user-not-found": "The email or password is incorrect.",
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/weak-password": "Choose a password with at least 8 characters.",
    "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
    "auth/operation-not-allowed": "Enable this sign-in method in Firebase Authentication, then try again.",
    "auth/unauthorized-domain": "Add speakwithjovany.com and www.speakwithjovany.com to Firebase Authentication authorized domains.",
    "auth/popup-blocked": "Allow pop-ups for this site to continue signing in.",
    "auth/popup-closed-by-user": "The sign-in window was closed before completion.",
    "auth/account-exists-with-different-credential": "An account already exists with this email. Use its original sign-in method.",
  };
  return messages[code] || (error instanceof Error ? error.message : "Firebase could not complete this request. Check the Firebase Authentication setup and try again.");
}

function userResult(user: FirebaseUser): FirebaseClientUser {
  return { uid: user.uid, email: user.email || "", displayName: user.displayName || "", emailVerified: user.emailVerified };
}

export async function firebaseSignUp(email: string, password: string, displayName: string) {
  try {
    const api = await firebaseReady();
    const credential = await api.createUserWithEmailAndPassword(api.auth, email.trim(), password);
    await api.updateProfile(credential.user, { displayName: displayName.trim() });
    await api.sendEmailVerification(credential.user);
    await api.signOut(api.auth);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSignIn(email: string, password: string): Promise<FirebaseClientUser> {
  try {
    const api = await firebaseReady();
    const credential = await api.signInWithEmailAndPassword(api.auth, email.trim(), password);
    if (!credential.user.emailVerified) {
      try { await api.sendEmailVerification(credential.user); } catch { /* Keep the account signed out if verification email fails. */ }
      await api.signOut(api.auth);
      throw new Error("Check your email and verify your address before logging in. A new verification email was sent when possible.");
    }
    return userResult(credential.user);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSignInWithProvider(provider: "google" | "apple"): Promise<FirebaseClientUser> {
  try {
    const api = await firebaseReady();
    const credential = provider === "google"
      ? await api.signInWithPopup(api.auth, new api.GoogleAuthProvider())
      : await api.signInWithPopup(api.auth, new api.OAuthProvider("apple.com"));
    return userResult(credential.user);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSendPasswordReset(email: string) {
  try {
    const api = await firebaseReady();
    await api.sendPasswordResetEmail(api.auth, email.trim());
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export function subscribeFirebaseUser(callback: (user: FirebaseClientUser | null) => void) {
  let unsubscribe: (() => void) | undefined;
  let disposed = false;
  void firebaseReady().then((api) => {
    if (disposed) return;
    unsubscribe = api.onAuthStateChanged(api.auth, (user) => callback(user ? userResult(user) : null));
  }).catch(() => callback(null));
  return () => { disposed = true; unsubscribe?.(); };
}

export async function firebaseSignOut() {
  try { const api = await firebaseReady(); await api.signOut(api.auth); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}
