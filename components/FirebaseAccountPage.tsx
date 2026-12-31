"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { firebaseCurrentProfile, firebaseFinishMfaEnrollment, firebaseGetMfaFactors, firebaseRemoveMfaFactor, firebaseResendCurrentVerification, firebaseSignOut, firebaseStartMfaEnrollment, firebaseUpdateAccountEmail, firebaseUpdateAccountProfile, firebaseUploadProfilePhoto, isFirebaseAppCheckConfigured, subscribeFirebaseUser, type FirebaseClientUser, type FirebaseMfaFactor } from "@/lib/firebase-auth";
import { useLanguage } from "@/lib/i18n";

type AccountData = { user: FirebaseClientUser; profile: Record<string, unknown> | null };

export default function FirebaseAccountPage() {
  const router = useRouter();
  const { t, setLanguage } = useLanguage();
  const [account, setAccount] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [language, setPreferredLanguage] = useState("en");
  const [profileNotice, setProfileNotice] = useState("");
  const [verificationNotice, setVerificationNotice] = useState("");
  const [photoNotice, setPhotoNotice] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  useEffect(() => subscribeFirebaseUser((user) => {
    if (!user) { router.replace("/login"); return; }
    setAccount({ user, profile: null });
    void firebaseCurrentProfile().then((result) => {
      if (result) {
        setAccount(result);
        if (typeof result.profile?.preferredLanguage === "string") setLanguage(result.profile.preferredLanguage as "en" | "ht" | "fr" | "es");
      }
    }).catch(() => {
      // Authentication remains valid even when Firestore has no profile yet.
      // The signed-in Firebase Auth details already provide the portal fallback.
    }).finally(() => setLoading(false));
  }), [router, setLanguage]);
  useEffect(() => {
    if (!account) return;
    setName(typeof account.profile?.displayName === "string" && account.profile.displayName ? account.profile.displayName : account.user.displayName);
    setPreferredLanguage(typeof account.profile?.preferredLanguage === "string" ? account.profile.preferredLanguage : "en");
  }, [account?.user.uid, account?.profile?.displayName, account?.profile?.preferredLanguage, account?.user.displayName]);

  async function signOut() {
    setBusy(true);
    try { await firebaseSignOut(); router.replace("/login"); }
    finally { setBusy(false); }
  }

  if (loading || !account) return <main className="flex min-h-screen items-center justify-center bg-[#F6F6F8] px-4 py-24"><div className="w-full max-w-3xl animate-pulse rounded-3xl bg-white p-10 shadow-sm" /></main>;
  const displayName = typeof account.profile?.displayName === "string" && account.profile.displayName ? account.profile.displayName : account.user.displayName;
  const preferredLanguage = typeof account.profile?.preferredLanguage === "string" ? account.profile.preferredLanguage : "en";

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!account) return;
    const currentAccount = account;
    setBusy(true);
    setProfileNotice("");
    try {
      await firebaseUpdateAccountProfile(name, language);
      setProfileNotice(t("Profile updated."));
      setAccount({ ...currentAccount, user: { ...currentAccount.user, displayName: name.trim() }, profile: { ...currentAccount.profile, displayName: name.trim(), preferredLanguage: language } });
      setLanguage(language as "en" | "ht" | "fr" | "es");
    } catch (error) { setProfileNotice(error instanceof Error ? error.message : t("Profile could not be updated.")); }
    finally { setBusy(false); }
  }

  async function updateEmail(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setProfileNotice("");
    try { await firebaseUpdateAccountEmail(newEmail, currentPassword); router.replace("/login?email-updated=1"); }
    catch (error) { setProfileNotice(error instanceof Error ? error.message : t("Email could not be updated.")); }
    finally { setBusy(false); }
  }

  async function resendVerification() {
    setBusy(true);
    setVerificationNotice("");
    try { await firebaseResendCurrentVerification(); setVerificationNotice(t("Verification email sent. Check your inbox and spam folder.")); }
    catch (error) { setVerificationNotice(error instanceof Error ? error.message : t("The verification email could not be sent.")); }
    finally { setBusy(false); }
  }

  async function uploadPhoto(file?: File) {
    if (!file || !account) return;
    setBusy(true);
    setPhotoNotice("");
    try {
      const photoURL = await firebaseUploadProfilePhoto(file);
      setAccount({ ...account, user: { ...account.user, photoURL } });
      setPhotoNotice(t("Profile photo updated."));
    } catch (error) { setPhotoNotice(error instanceof Error ? error.message : t("Profile photo could not be uploaded.")); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#F6F6F8] px-4 pb-16 pt-28 sm:px-6"><div className="mx-auto max-w-5xl"><header className="mb-7 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-4">{account.user.photoURL ? <img src={account.user.photoURL} alt="" className="size-16 rounded-full border-2 border-white object-cover shadow-lg" /> : <div aria-hidden="true" className="grid size-16 place-items-center rounded-full border border-blue-100 bg-gradient-to-br from-white to-blue-100 text-xl font-bold text-[#101B35]">{displayName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "JGE"}</div>}<div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#145DFF]">JGE Client Portal</p><h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-[#101B35]">{t("My account")}</h1><p className="mt-1 text-sm text-slate-600">{displayName}</p></div></div><button onClick={() => void signOut()} disabled={busy} className="rounded-full bg-[#101B35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#145DFF] disabled:opacity-60">{busy ? t("Please wait…") : t("Sign out")}</button></header>
      <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"><div><h2 className="font-semibold text-[#101B35]">{t("Profile photo")}</h2><p className="mt-1 text-xs text-slate-500">{t("Upload a PNG, JPEG, or WebP image up to 5 MB.")}</p>{photoNotice && <p role="status" className="mt-2 text-xs text-slate-600">{photoNotice}</p>}</div><label className={`inline-flex cursor-pointer items-center rounded-full px-4 py-2.5 text-sm font-semibold text-white ${busy ? "bg-slate-400" : "bg-[#145DFF] hover:bg-[#101B35]"}`}>{busy ? t("Please wait…") : t("Upload photo")}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={event => { void uploadPhoto(event.target.files?.[0]); event.currentTarget.value = ""; }} className="sr-only" /></label></section>      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><h2 className="font-heading text-xl font-bold text-[#101B35]">{t("My profile")}</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Email verification")}</dt><dd className="mt-1 text-sm font-medium text-[#101B35]">{account.user.emailVerified ? t("Verified") : t("Not verified")}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Email Address")}</dt><dd className="mt-1 break-all text-sm font-medium text-[#101B35]">{account.user.email}</dd></div></dl><form onSubmit={saveProfile} className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-xs font-medium text-slate-600">{t("Full Name")}<input required minLength={2} maxLength={100} value={name || displayName} onChange={event => setName(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" /></label><label className="text-xs font-medium text-slate-600">{t("Preferred language")}<select value={language || preferredLanguage} onChange={event => setPreferredLanguage(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="en">English</option><option value="ht">Kreyòl ayisyen</option><option value="fr">Français</option><option value="es">Español</option></select></label><button disabled={busy} className="rounded-full bg-[#101B35] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">{t("Save profile")}</button></form><form onSubmit={updateEmail} className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2"><label className="text-xs font-medium text-slate-600">{t("New email address")}<input type="email" required value={newEmail} onChange={event => setNewEmail(event.target.value)} autoComplete="email" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" /></label><label className="text-xs font-medium text-slate-600">{t("Current password (email/password accounts)")}<input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" /></label><button disabled={busy} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-[#101B35] disabled:opacity-60">{t("Update email")}</button></form>{profileNotice && <p role="status" className="mt-3 text-xs text-slate-600">{profileNotice}</p>}</section>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><AccountMfa /><section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-[#101B35]">{t("Appointments")}</h2><p className="mt-2 text-sm text-slate-500">{t("Appointment records will appear here when linked to this Firebase account.")}</p><Link href="/book" className="mt-4 inline-flex text-sm font-semibold text-[#145DFF]">{t("Book an Appointment")} →</Link></section><section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-[#101B35]">{t("Services and status")}</h2><p className="mt-2 text-sm text-slate-500">{t("No service records are currently linked to this account.")}</p></section><section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-[#101B35]">{t("Payments and receipts")}</h2><p className="mt-2 text-sm text-slate-500">{t("No payment records are currently linked to this account.")}</p></section><section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-[#101B35]">{t("Documents")}</h2><p className="mt-2 text-sm text-slate-500">{t("Private customer document access is not enabled in this account.")}</p></section></div>
    </div></main>;
}

function AccountMfa() {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [factors, setFactors] = useState<FirebaseMfaFactor[]>([]);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => { void firebaseGetMfaFactors().then(setFactors).catch(() => setNotice(t("Two-step verification could not be loaded."))); }, [t]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      if (!codeSent) {
        if (!container.current) throw new Error(t("Verification could not start. Reload the page and try again."));
        await firebaseStartMfaEnrollment(phone.trim(), container.current);
        setCodeSent(true);
        setNotice(t("A verification code was sent to your phone."));
      } else {
        await firebaseFinishMfaEnrollment(code.trim());
        setFactors(await firebaseGetMfaFactors());
        setCodeSent(false);
        setCode("");
        setNotice(t("Two-step verification is active."));
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : t("Two-step verification could not be updated.")); }
    finally { setBusy(false); }
  }

  async function removeFactor(uid: string) {
    setBusy(true);
    try { await firebaseRemoveMfaFactor(uid); setFactors(await firebaseGetMfaFactors()); }
    catch (error) { setNotice(error instanceof Error ? error.message : t("Two-step verification could not be updated.")); }
    finally { setBusy(false); }
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-[#101B35]">{t("Two-step verification")}</h2>{factors.length ? <div className="mt-2 space-y-2">{factors.map(factor => <div key={factor.uid} className="flex items-center justify-between gap-2 text-sm text-slate-600"><span>{t("SMS phone")} · {factor.phoneNumber}</span><button type="button" disabled={busy} onClick={() => void removeFactor(factor.uid)} className="text-xs font-semibold text-rose-700 disabled:opacity-50">{t("Remove")}</button></div>)}</div> : <p className="mt-2 text-sm text-slate-500">{t("Add a phone to require a second verification step at login.")}</p>}{!factors.length && <form onSubmit={submit} className="mt-3 space-y-2"><label className="block text-[11px] font-medium text-slate-600">{t(codeSent ? "SMS verification code" : "Phone number in international format")}<input required value={codeSent ? code : phone} onChange={event => codeSent ? setCode(event.target.value) : setPhone(event.target.value)} autoComplete={codeSent ? "one-time-code" : "tel"} placeholder={codeSent ? "123456" : "+1 555 123 4567"} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" /></label><button disabled={busy} className="rounded-full bg-[#101B35] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? t("Please wait…") : t(codeSent ? "Verify phone" : "Add phone")}</button></form>}<div ref={container} aria-hidden="true" />{notice && <p role="status" className="mt-2 text-xs text-slate-600">{notice}</p>}</section>;
}
