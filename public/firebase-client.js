import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, signOut, signInWithPopup, GoogleAuthProvider, OAuthProvider, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";

try {
  const configElement = document.querySelector('meta[name="jge-firebase-config"]');
  const config = configElement?.content ? JSON.parse(configElement.content) : null;
  if (!config?.apiKey || !config?.authDomain || !config?.projectId || !config?.appId) {
    throw new Error("Firebase public configuration is missing. Add the NEXT_PUBLIC_FIREBASE_* values and redeploy.");
  }

  const app = getApps().length ? getApps()[0] : initializeApp(config);
  const auth = getAuth(app);
  await setPersistence(auth, browserLocalPersistence);

  window.jgeFirebase = {
    auth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile,
    signOut,
    signInWithPopup,
    GoogleAuthProvider,
    OAuthProvider,
    onAuthStateChanged,
  };
  window.dispatchEvent(new Event("jge:firebase-ready"));

  if (await isSupported()) getAnalytics(app);
} catch (error) {
  window.jgeFirebaseError = error instanceof Error ? error.message : "Firebase Authentication could not initialize.";
  window.dispatchEvent(new Event("jge:firebase-ready"));
}
