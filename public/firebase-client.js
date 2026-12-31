import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, confirmPasswordReset, verifyPasswordResetCode, updateProfile, updateEmail, reauthenticateWithCredential, reauthenticateWithPopup, EmailAuthProvider, signOut, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, getMultiFactorResolver, multiFactor, PhoneAuthProvider, PhoneMultiFactorGenerator, RecaptchaVerifier } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js";

try {
  const configElement = document.querySelector('meta[name="jge-firebase-config"]');
  const config = configElement?.content ? JSON.parse(configElement.content) : null;
  if (!config?.apiKey || !config?.authDomain || !config?.projectId || !config?.appId) {
    throw new Error("Firebase public configuration is missing. Add the NEXT_PUBLIC_FIREBASE_* values and redeploy.");
  }

  const app = getApps().length ? getApps()[0] : initializeApp(config);
  if (config.appCheckSiteKey) {
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(config.appCheckSiteKey), isTokenAutoRefreshEnabled: true });
  }
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);
  let pendingMfaResolver = null;
  let pendingMfaVerificationId = "";
  let pendingMfaUser = null;
  let pendingEnrollmentVerificationId = "";
  await setPersistence(auth, browserLocalPersistence);

  window.jgeFirebase = {
    auth,
    db,
    setPersistence: (remember) => setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence),
    currentUser: () => auth.currentUser,
    beginMfaSignIn: async (error, container) => {
      const resolver = getMultiFactorResolver(auth, error);
      const hint = resolver.hints.find((item) => item.factorId === PhoneMultiFactorGenerator.FACTOR_ID);
      if (!hint) throw new Error("No supported second factor is enrolled on this account. Contact JGE for help.");
      pendingMfaResolver = resolver;
      const verifier = new RecaptchaVerifier(auth, container, { size: "invisible" });
      try {
        pendingMfaVerificationId = await new PhoneAuthProvider(auth).verifyPhoneNumber({ multiFactorHint: hint, session: resolver.session }, verifier);
      } finally { await verifier.clear(); }
    },
    resendMfaSignIn: async (container) => {
      const resolver = pendingMfaResolver;
      const hint = resolver?.hints.find((item) => item.factorId === PhoneMultiFactorGenerator.FACTOR_ID);
      if (!resolver || !hint) throw new Error("Request a new sign-in code by starting again.");
      const verifier = new RecaptchaVerifier(auth, container, { size: "invisible" });
      try {
        pendingMfaVerificationId = await new PhoneAuthProvider(auth).verifyPhoneNumber({ multiFactorHint: hint, session: resolver.session }, verifier);
      } finally { await verifier.clear(); }
    },
    finishMfaSignIn: async (code) => {
      if (!pendingMfaResolver || !pendingMfaVerificationId) throw new Error("Request a new verification code first.");
      const credential = PhoneAuthProvider.credential(pendingMfaVerificationId, code);
      const result = await pendingMfaResolver.resolveSignIn(PhoneMultiFactorGenerator.assertion(credential));
      pendingMfaResolver = null;
      pendingMfaVerificationId = "";
      return result.user;
    },
    beginMfaEnrollment: async (phoneNumber, container) => {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in again to update two-step verification.");
      pendingMfaUser = user;
      const session = await multiFactor(user).getSession();
      const verifier = new RecaptchaVerifier(auth, container, { size: "invisible" });
      try {
        pendingEnrollmentVerificationId = await new PhoneAuthProvider(auth).verifyPhoneNumber({ phoneNumber, session }, verifier);
      } finally { await verifier.clear(); }
    },
    finishMfaEnrollment: async (code) => {
      if (!pendingMfaUser || !pendingEnrollmentVerificationId) throw new Error("Request a new verification code first.");
      const credential = PhoneAuthProvider.credential(pendingEnrollmentVerificationId, code);
      await multiFactor(pendingMfaUser).enroll(PhoneMultiFactorGenerator.assertion(credential), "JGE SMS verification");
      pendingEnrollmentVerificationId = "";
      pendingMfaUser = null;
    },
    getMfaFactors: () => {
      const user = auth.currentUser;
      return user ? multiFactor(user).enrolledFactors.map((factor) => ({ uid: factor.uid, phoneNumber: factor.phoneNumber || "" })) : [];
    },
    removeMfaFactor: async (uid) => {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in again to update two-step verification.");
      const factor = multiFactor(user).enrolledFactors.find((item) => item.uid === uid);
      if (factor) await multiFactor(user).unenroll(factor);
    },
    verifyResetCode: async (code) => verifyPasswordResetCode(auth, code),
    finishPasswordReset: async (code, password) => confirmPasswordReset(auth, code, password),
    updateAccountProfile: async (displayName, preferredLanguage) => {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in again to update your profile.");
      await updateProfile(user, { displayName });
      const existing = await getDoc(doc(db, "users", user.uid));
      const profile = existing.exists() ? existing.data() : {};
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid, email: user.email || "", displayName, preferredLanguage,
        termsAcceptedAt: typeof profile.termsAcceptedAt === "string" ? profile.termsAcceptedAt : new Date().toISOString(),
        ...(existing.exists() ? {} : { createdAt: serverTimestamp() }), updatedAt: serverTimestamp(),
      }, { merge: true });
    },
    uploadProfilePhoto: async (file) => {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in again to upload a profile photo.");
      if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error("Choose a PNG, JPEG, or WebP image smaller than 5 MB.");
      }
      const photoRef = ref(storage, `profile-photos/${user.uid}/avatar-${Date.now()}`);
      await uploadBytes(photoRef, file, { contentType: file.type });
      const photoURL = await getDownloadURL(photoRef);
      await updateProfile(user, { photoURL });
      return photoURL;
    },
    updateAccountEmail: async (email, password) => {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in again to update your email address.");
      if (user.providerData.some((provider) => provider.providerId === "google.com")) {
        await reauthenticateWithPopup(user, new GoogleAuthProvider());
      } else {
        if (!password) throw new Error("Enter your current password to confirm this email change.");
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email || "", password));
      }
      await updateEmail(user, email);
      await sendEmailVerification(user);
      const profile = await getDoc(doc(db, "users", user.uid));
      const current = profile.exists() ? profile.data() : {};
      await setDoc(doc(db, "users", user.uid), { uid: user.uid, email, displayName: user.displayName || "", preferredLanguage: current.preferredLanguage || "en", termsAcceptedAt: current.termsAcceptedAt || new Date().toISOString(), ...(profile.exists() ? {} : { createdAt: serverTimestamp() }), updatedAt: serverTimestamp() }, { merge: true });
      await signOut(auth);
    },
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile,
    signOut,
    signInWithPopup,
    GoogleAuthProvider,
    onAuthStateChanged,
    createProfile: async (user, profile) => {
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email || "",
        displayName: user.displayName || profile.displayName || "",
        preferredLanguage: profile.preferredLanguage,
        termsAcceptedAt: profile.termsAcceptedAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    saveProfile: async (user, profile) => {
      const reference = doc(db, "users", user.uid);
      const existing = await getDoc(reference);
      await setDoc(reference, {
        uid: user.uid,
        email: user.email || "",
        displayName: user.displayName || profile.displayName || "",
        preferredLanguage: profile.preferredLanguage,
        termsAcceptedAt: profile.termsAcceptedAt,
        ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
        updatedAt: serverTimestamp(),
      }, { merge: true });
    },
    getProfile: async (user) => {
      const snapshot = await getDoc(doc(db, "users", user.uid));
      return snapshot.exists() ? snapshot.data() : null;
    },
  };
  window.dispatchEvent(new Event("jge:firebase-ready"));

  if (await isSupported()) getAnalytics(app);
} catch (error) {
  window.jgeFirebaseError = error instanceof Error ? error.message : "Firebase Authentication could not initialize.";
  window.dispatchEvent(new Event("jge:firebase-ready"));
}
