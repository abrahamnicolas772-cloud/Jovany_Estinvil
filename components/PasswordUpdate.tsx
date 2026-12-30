"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AccountSidePanel from "@/components/AccountSidePanel";
import { useLanguage } from "@/lib/i18n";
import { firebaseCompletePasswordReset, firebaseVerifyResetCode } from "@/lib/firebase-auth";

export default function PasswordUpdate() {
  const { t } = useLanguage();
  const [code, setCode] = useState("");
  const [valid, setValid] = useState(false);
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const actionCode = new URLSearchParams(window.location.search).get("oobCode") || "";
    setCode(actionCode);
    if (!actionCode) {
      setNotice(t("Open the password reset link from your email to continue."));
      setChecking(false);
      return;
    }
    void firebaseVerifyResetCode(actionCode).then(() => setValid(true)).catch((error) => setNotice(error instanceof Error ? error.message : t("This password reset link has expired or was already used."))).finally(() => setChecking(false));
  }, [t]);

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmation") || "");
    setNotice("");
    if (password !== confirmation) { setNotice(t("Passwords do not match.")); return; }
    setBusy(true);
    try { await firebaseCompletePasswordReset(code, password); setComplete(true); setValid(false); }
    catch (error) { setNotice(error instanceof Error ? error.message : t("The password could not be updated.")); }
    finally { setBusy(false); }
  }

  return <><Navbar /><main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#F6F6F8] px-4 py-24 sm:px-6"><div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/Back image.jpg')" }} /><section className="relative w-full max-w-md rounded-[1.75rem] border border-white bg-white p-7 shadow-[0_24px_70px_rgba(16,27,53,.1)] sm:p-9 lg:grid lg:max-w-[880px] lg:grid-cols-[.95fr_1.05fr] lg:gap-8"><AccountSidePanel kicker={t("Account security")} title={t("Secure your account.")} description={t("Choose a new password to continue securely.")} /><div className="min-w-0 lg:flex lg:flex-col lg:justify-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#145DFF]">JGE Client Portal</p><h1 className="mt-3 font-heading text-3xl font-semibold text-[#101B35]">{t("Set a new password")}</h1>{complete ? <div className="mt-5"><p className="text-sm text-emerald-800">{t("Your password has been reset. Sign in with your new password.")}</p><Link href="/login" className="mt-5 inline-flex rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">{t("Login")}</Link></div> : <form onSubmit={resetPassword} className="mt-6 space-y-4">{valid && <><label className="block text-xs font-medium text-slate-500">{t("New password")}<input name="password" type="password" required minLength={15} maxLength={128} autoComplete="new-password" className="mt-2 h-12 w-full rounded-full bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none focus:ring-4 focus:ring-[#145DFF]/10" /></label><label className="block text-xs font-medium text-slate-500">{t("Confirm Password")}<input name="confirmation" type="password" required minLength={15} maxLength={128} autoComplete="new-password" className="mt-2 h-12 w-full rounded-full bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none focus:ring-4 focus:ring-[#145DFF]/10" /></label><p className="text-[11px] text-slate-500">{t("Use 15–128 characters with uppercase and lowercase letters, a number, and a symbol.")}</p></>}{notice && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">{notice}</p>}{valid && <button disabled={busy || checking} className="min-h-12 w-full rounded-full bg-[#101B35] px-5 text-sm font-bold text-white transition hover:bg-[#145DFF] disabled:opacity-60">{busy ? t("Please wait…") : t("Update password")}</button>}</form>}</div></section></main></>;
}
