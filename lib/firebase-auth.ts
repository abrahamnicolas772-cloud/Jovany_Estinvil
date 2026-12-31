"use client";

export type FirebaseClientUser = { uid: string; email: string; displayName: string; photoURL: string; emailVerified: boolean; preferredLanguage?: string };
type FirebaseUser = { uid: string; email: string | null; displayName: string | null; photoURL?: string | null; emailVerified: boolean };
type FirebaseCredential = { user: FirebaseUser };
type FirebaseProvider = { providerId: string };
export type FirebaseMfaFactor = { uid: string; phoneNumber: string };

export type FirebaseBrowserApi = {
  auth: unknown;
  setPersistence: (remember: boolean) => Promise<void>;
  currentUser: () => FirebaseUser | null;
  createUserWithEmailAndPassword: (auth: unknown, email: string, password: string) => Promise<FirebaseCredential>;
  signInWithEmailAndPassword: (auth: unknown, email: string, password: string) => Promise<FirebaseCredential>;
  sendEmailVerification: (user: FirebaseUser) => Promise<void>;
  sendPasswordResetEmail: (auth: unknown, email: string, settings?: { url: string; handleCodeInApp: boolean }) => Promise<void>;
  updateProfile: (user: FirebaseUser, profile: { displayName: string }) => Promise<void>;
  signOut: (auth: unknown) => Promise<void>;
  signInWithPopup: (auth: unknown, provider: FirebaseProvider) => Promise<FirebaseCredential>;
  GoogleAuthProvider: new () => FirebaseProvider;
  onAuthStateChanged: (auth: unknown, callback: (user: FirebaseUser | null) => void) => () => void;
  createProfile: (user: FirebaseUser, profile: { displayName: string; preferredLanguage: string; termsAcceptedAt: string }) => Promise<void>;
  saveProfile: (user: FirebaseUser, profile: { displayName?: string; preferredLanguage: string; termsAcceptedAt: string }) => Promise<void>;
  getProfile: (user: FirebaseUser) => Promise<Record<string, unknown> | null>;
  beginMfaSignIn: (error: unknown, container: HTMLElement) => Promise<void>;
  resendMfaSignIn: (container: HTMLElement) => Promise<void>;
  finishMfaSignIn: (code: string) => Promise<FirebaseUser>;
  beginMfaEnrollment: (phoneNumber: string, container: HTMLElement) => Promise<void>;
  finishMfaEnrollment: (code: string) => Promise<void>;
  getMfaFactors: () => FirebaseMfaFactor[];
  removeMfaFactor: (uid: string) => Promise<void>;
  verifyResetCode: (code: string) => Promise<string>;
  finishPasswordReset: (code: string, password: string) => Promise<void>;
  updateAccountProfile: (displayName: string, preferredLanguage: string) => Promise<void>;
  uploadProfilePhoto: (file: File) => Promise<string>;
  updateAccountEmail: (email: string, password: string) => Promise<void>;
};

declare global {
  interface Window { jgeFirebase?: FirebaseBrowserApi; jgeFirebaseError?: string }
}

export function isFirebaseConfigured() { return Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY); }
export function isFirebaseAppCheckConfigured() { return Boolean(process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY); }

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
    "auth/weak-password": "Choose a stronger password with at least 15 characters.",
    "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
    "auth/operation-not-allowed": "Enable this sign-in method in Firebase Authentication, then try again.",
    "auth/unauthorized-domain": "Add speakwithjovany.com and www.speakwithjovany.com to Firebase Authentication authorized domains.",
    "auth/popup-blocked": "Allow pop-ups for this site to continue signing in.",
    "auth/popup-closed-by-user": "The sign-in window was closed before completion.",
    "auth/account-exists-with-different-credential": "An account already exists with this email. Use its original sign-in method.",
    "permission-denied": "Firebase denied saving the profile. Check that the published Firestore rules match firebase/firestore.rules and allow each signed-in user to create their own /users/{uid} profile.",
    "unavailable": "Firebase Firestore is temporarily unavailable. Your account may already be created; try logging in again shortly.",
    "not-found": "The Firestore database was not found for this Firebase project. Create the database in Firebase Console, then try again.",
  };
  return messages[code] || (error instanceof Error ? error.message : "Firebase could not complete this request. Check the Firebase Authentication setup and try again.");
}

function userResult(user: FirebaseUser): FirebaseClientUser {
  return { uid: user.uid, email: user.email || "", displayName: user.displayName || "", photoURL: user.photoURL || "", emailVerified: user.emailVerified };
}

export async function firebaseResendCurrentVerification() {
  try {
    const api = await firebaseReady();
    const user = api.currentUser();
    if (!user) throw new Error("Sign in again before requesting another verification email.");
    if (user.emailVerified) throw new Error("Your email is already verified.");
    await api.sendEmailVerification(user);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSignUp(email: string, password: string, displayName: string, preferredLanguage: string, acceptedTerms: boolean) {
  try {
    if (password.length < 15 || password.length > 128 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) throw new Error("Use 15–128 characters with uppercase and lowercase letters, a number, and a symbol.");
    if (displayName.trim().length < 2 || displayName.trim().length > 100) throw new Error("Enter a name between 2 and 100 characters.");
    if (!["en", "ht", "fr", "es"].includes(preferredLanguage)) throw new Error("Choose a supported preferred language.");
    if (!acceptedTerms) throw new Error("Accept the Terms of Service and Privacy Policy to create your account.");
    const api = await firebaseReady();
    const credential = await api.createUserWithEmailAndPassword(api.auth, email.trim(), password);
    await api.updateProfile(credential.user, { displayName: displayName.trim() });
    try { await api.createProfile(credential.user, { displayName: displayName.trim(), preferredLanguage, termsAcceptedAt: new Date().toISOString() }); }
    catch (error) {
      // Authentication is already created. A Firestore profile failure must not
      // turn a successful signup/login into a misleading authentication error.
      console.warn("Firebase Auth account created; profile write deferred.", error && typeof error === "object" && "code" in error ? String(error.code) : "profile-write-failed");
    }
    await api.sendEmailVerification(credential.user);
    await api.signOut(api.auth);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSignIn(email: string, password: string, remember = false, recaptchaContainer?: HTMLElement | null): Promise<FirebaseClientUser | null> {
  try {
    const api = await firebaseReady();
    await api.setPersistence(remember);
    const credential = await api.signInWithEmailAndPassword(api.auth, email.trim(), password);
    if (!credential.user.emailVerified) {
      await api.signOut(api.auth);
      throw new Error("Your email address is not verified yet. Select Resend verification email and sign in again after confirming it.");
    }
    return userResult(credential.user);
  } catch (error) {
    const api = await firebaseReady();
    if (error && typeof error === "object" && "code" in error && error.code === "auth/multi-factor-auth-required" && recaptchaContainer) {
      await api.beginMfaSignIn(error, recaptchaContainer);
      return null;
    }
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function firebaseResendVerification(email: string, password: string) {
  try {
    const api = await firebaseReady();
    const credential = await api.signInWithEmailAndPassword(api.auth, email.trim(), password);
    if (credential.user.emailVerified) {
      await api.signOut(api.auth);
      throw new Error("This email address is already verified. You can log in now.");
    }
    await api.sendEmailVerification(credential.user);
    await api.signOut(api.auth);
  } catch (error) {
    try { const api = await firebaseReady(); await api.signOut(api.auth); } catch { /* Preserve the original verification error. */ }
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function firebaseSignInWithProvider(preferredLanguage: string, acceptedTerms: boolean, remember = false, recaptchaContainer?: HTMLElement | null): Promise<FirebaseClientUser | null> {
  try {
    if (!acceptedTerms) throw new Error("Accept the Terms of Service and Privacy Policy before continuing with Google.");
    const api = await firebaseReady();
    await api.setPersistence(remember);
    const credential = await api.signInWithPopup(api.auth, new api.GoogleAuthProvider());
    try {
      const profile = await api.getProfile(credential.user);
      await api.saveProfile(credential.user, {
        displayName: credential.user.displayName || "",
        preferredLanguage: typeof profile?.preferredLanguage === "string" ? profile.preferredLanguage : preferredLanguage,
        termsAcceptedAt: typeof profile?.termsAcceptedAt === "string" ? profile.termsAcceptedAt : new Date().toISOString(),
      });
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (!code.includes("permission-denied")) throw error;
    }
    return userResult(credential.user);
  } catch (error) {
    const api = await firebaseReady();
    if (error && typeof error === "object" && "code" in error && error.code === "auth/multi-factor-auth-required" && recaptchaContainer) {
      await api.beginMfaSignIn(error, recaptchaContainer);
      return null;
    }
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function firebaseFinishMfaSignIn(code: string) {
  try { const api = await firebaseReady(); return userResult(await api.finishMfaSignIn(code)); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseResendMfaSignIn(container: HTMLElement) {
  try { const api = await firebaseReady(); await api.resendMfaSignIn(container); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseStartMfaEnrollment(phoneNumber: string, container: HTMLElement) {
  try { const api = await firebaseReady(); await api.beginMfaEnrollment(phoneNumber, container); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseFinishMfaEnrollment(code: string) {
  try { const api = await firebaseReady(); await api.finishMfaEnrollment(code); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseGetMfaFactors() {
  const api = await firebaseReady();
  return api.getMfaFactors();
}

export async function firebaseRemoveMfaFactor(uid: string) {
  try { const api = await firebaseReady(); await api.removeMfaFactor(uid); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseSendPasswordReset(email: string) {
  try {
    const api = await firebaseReady();
    await api.sendPasswordResetEmail(api.auth, email.trim(), { url: `${window.location.origin}/account/update-password`, handleCodeInApp: true });
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseVerifyResetCode(code: string) {
  try { const api = await firebaseReady(); return await api.verifyResetCode(code); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseCompletePasswordReset(code: string, password: string) {
  try {
    if (password.length < 15 || password.length > 128 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) throw new Error("Use 15–128 characters with uppercase and lowercase letters, a number, and a symbol.");
    const api = await firebaseReady();
    await api.finishPasswordReset(code, password);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseUpdateAccountProfile(displayName: string, preferredLanguage: string) {
  try {
    if (displayName.trim().length < 2 || displayName.trim().length > 100) throw new Error("Enter a name between 2 and 100 characters.");
    if (!["en", "ht", "fr", "es"].includes(preferredLanguage)) throw new Error("Choose a supported preferred language.");
    const api = await firebaseReady();
    await api.updateAccountProfile(displayName.trim(), preferredLanguage);
  } catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseUploadProfilePhoto(file: File) {
  try { const api = await firebaseReady(); return await api.uploadProfilePhoto(file); }
  catch (error) { throw new Error(friendlyFirebaseError(error)); }
}

export async function firebaseUpdateAccountEmail(email: string, password: string) {
  try {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new Error("Enter a valid email address.");
    const api = await firebaseReady();
    await api.updateAccountEmail(email.trim(), password);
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

export async function firebaseCurrentProfile() {
  const api = await firebaseReady();
  const user = api.currentUser();
  if (!user) return null;
  const profile = await api.getProfile(user);
  return { user: userResult(user), profile };
}
