"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useLanguage, type Language } from "@/lib/i18n";
import { firebaseFinishMfaSignIn, firebaseResendMfaSignIn, firebaseResendVerification, firebaseSendPasswordReset, firebaseSignIn, firebaseSignInWithProvider, firebaseSignUp, isFirebaseConfigured } from "@/lib/firebase-auth";
import AccountSidePanel from "@/components/AccountSidePanel";

export default function AccountAccess({ mode }: { mode: "login" | "signup" }) {
  const { t, language, setLanguage } = useLanguage();
  const isSignup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mfaPending, setMfaPending] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const mfaContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("email-updated") === "1") setNotice(t("Your email was changed. Verify the new address before signing in."));
  }, [t]);

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    if (!isFirebaseConfigured()) {
      setNotice(t("Client login is not configured yet. Please try again later or contact Jovany."));
      return;
    }

    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    try {
      if (isSignup) {
        const fullName = String(form.get("fullName") ?? "").trim();
        if (password !== confirmPassword) throw new Error(t("Passwords do not match."));
        await firebaseSignUp(email, password, fullName, language, termsAccepted);
        setNotice(t("Check your email to confirm your account before signing in."));
      } else {
        setVerificationPending(false);
        const user = await firebaseSignIn(email, password, rememberMe, mfaContainer.current);
        if (user) window.location.assign("/account");
        else { setMfaPending(true); setNotice(t("We sent a second-step verification code to your enrolled phone.")); }
      }
    } catch (error) {
      if (!isSignup && error instanceof Error && error.message.includes("email is not verified")) setVerificationPending(true);
      setNotice(error instanceof Error ? error.message : t("Unable to complete sign-in. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const resendVerification = async () => {
    const form = document.querySelector<HTMLFormElement>("form");
    const email = form?.querySelector<HTMLInputElement>('input[name="email"]')?.value.trim() || "";
    const password = form?.querySelector<HTMLInputElement>('input[name="password"]')?.value || "";
    if (!email || !password) { setNotice(t("Enter your email and password to resend the verification email.")); return; }
    setBusy(true);
    try { await firebaseResendVerification(email, password); setNotice(t("Verification email sent. Check your inbox and spam folder.")); }
    catch (error) { setNotice(error instanceof Error ? error.message : t("The verification email could not be sent.")); }
    finally { setBusy(false); }
  };

  const signInWithProvider = async () => {
    setNotice("");
    if (!isFirebaseConfigured()) {
      setNotice(t("Client login is not configured yet. Please try again later or contact Jovany."));
      return;
    }
    setBusy(true);
    try {
      const user = await firebaseSignInWithProvider(language, termsAccepted, rememberMe, mfaContainer.current);
      if (user) window.location.assign("/account");
      else { setMfaPending(true); setNotice(t("We sent a second-step verification code to your enrolled phone.")); }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t("Unable to complete sign-in. Please try again."));
    } finally { setBusy(false); }
  };

  const verifyMfa = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try { await firebaseFinishMfaSignIn(mfaCode); window.location.assign("/account"); }
    catch (error) { setNotice(error instanceof Error ? error.message : t("The verification code could not be confirmed.")); }
    finally { setBusy(false); }
  };

  const sendPasswordReset = async () => {
    const email = (document.querySelector<HTMLInputElement>('input[name="email"]')?.value ?? "").trim();
    if (!email) {
      setNotice(t("Enter your email address first, then select Forgot Password."));
      return;
    }
    if (!isFirebaseConfigured()) {
      setNotice(t("Client login is not configured yet. Please try again later or contact Jovany."));
      return;
    }
    setBusy(true);
    try {
      await firebaseSendPasswordReset(email);
      setNotice(t("If that email is registered, a password reset link is on its way."));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t("Unable to complete sign-in. Please try again."));
    }
    setBusy(false);
  };

  return (
    <>
      <Navbar />
      <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#F6F6F8] px-4 py-16 sm:px-6 sm:py-24 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-25"
          style={{ backgroundImage: "url('/Back image.jpg')" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#F6F6F8]/75 via-white/55 to-[#101B35]/35" />
        <section className="relative mx-auto w-full max-w-[440px] rounded-[1.75rem] border border-white/90 bg-white px-6 py-6 shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:px-9 sm:py-10 lg:grid lg:max-w-[940px] lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 lg:p-8 xl:gap-10 xl:p-9">
          <AccountSidePanel
            kicker={t("Client portal")}
            title={t(isSignup ? "Get started with your client account." : "Welcome back.")}
            description={t(isSignup ? "Create an account to manage your client access." : "Sign in securely to manage your client access.")}
          />
          <div className="min-w-0 lg:flex lg:flex-col lg:justify-center lg:px-2 lg:py-1">
          <header className="mb-5 text-left sm:mb-7 lg:mb-4">
            <h1 className="mt-4 font-heading text-[1.7rem] font-extrabold tracking-[-0.045em] text-[#101B35] sm:mt-6 lg:mt-0">{t(isSignup ? "Create your client account" : "Login to your account")}</h1>
            {isSignup && <p className="mt-1 text-sm text-slate-500 lg:hidden">{t("Create an account to manage your client access.")}</p>}
          </header>

          <form onSubmit={submitForm} className={`space-y-3 text-left sm:space-y-4 lg:space-y-3${mfaPending ? " hidden" : ""}`}>
            {isSignup && (
              <label className="block text-xs font-medium text-slate-500">
                {t("Full Name")} <span className="text-rose-500">*</span>
                <input name="fullName" autoComplete="name" required placeholder={t("Enter your full name")} className="mt-2 h-11 w-full rounded-full border border-transparent bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none transition placeholder:text-slate-400 focus:border-[#145DFF]/40 focus:ring-4 focus:ring-[#145DFF]/10 sm:h-12" />
              </label>
            )}
            {isSignup && <label className="block text-xs font-medium text-slate-500">{t("Preferred language")}<select value={language} onChange={event => setLanguage(event.target.value as Language)} className="mt-2 h-11 w-full rounded-full border border-transparent bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none focus:border-[#145DFF]/40 focus:ring-4 focus:ring-[#145DFF]/10"><option value="en">English</option><option value="ht">Kreyòl ayisyen</option><option value="fr">Français</option><option value="es">Español</option></select></label>}
            <label className="block text-xs font-medium text-slate-500">
              {t("Email Address")} <span className="text-rose-500">*</span>
              <input name="email" type="email" autoComplete="email" required onInput={() => setNotice("")} placeholder={t("Input your registered email")} className="mt-2 h-11 w-full rounded-full border border-transparent bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none transition placeholder:text-slate-400 focus:border-[#145DFF]/40 focus:ring-4 focus:ring-[#145DFF]/10 sm:h-12" />
            </label>
            <label className="block text-xs font-medium text-slate-500">
              {t("Password")} <span className="text-rose-500">*</span>
              <span className="relative mt-2 block">
                <input name="password" type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} required minLength={isSignup ? 15 : undefined} maxLength={isSignup ? 128 : undefined} onInput={() => setNotice("")} placeholder={t("Input your password")} className="h-11 w-full rounded-full border border-transparent bg-[#F2F2F6] px-4 pr-12 text-sm text-[#101B35] outline-none transition placeholder:text-slate-400 focus:border-[#145DFF]/40 focus:ring-4 focus:ring-[#145DFF]/10 sm:h-12" />
                <button type="button" onClick={() => setShowPassword((show) => !show)} aria-label={t(showPassword ? "Hide password" : "Show password")} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 transition hover:text-[#101B35]">
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </span>
            </label>
            {isSignup && <><p className="-mt-1 text-[11px] leading-4 text-slate-500">{t("Use 15–128 characters with uppercase and lowercase letters, a number, and a symbol.")}</p><label className="block text-xs font-medium text-slate-500">{t("Confirm Password")} <span className="text-rose-500">*</span><span className="relative mt-2 block"><input name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required minLength={15} maxLength={128} placeholder={t("Confirm your password")} className="h-11 w-full rounded-full border border-transparent bg-[#F2F2F6] px-4 pr-12 text-sm text-[#101B35] outline-none focus:border-[#145DFF]/40 focus:ring-4 focus:ring-[#145DFF]/10 sm:h-12" /><button type="button" onClick={() => setShowConfirmPassword(show => !show)} aria-label={t(showConfirmPassword ? "Hide password" : "Show password")} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400">{showConfirmPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}</button></span></label></>}

            {!isSignup && (
              <div className="flex items-center justify-between gap-3 pt-0.5 text-xs text-slate-500">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)} className="size-4 rounded border-slate-300 accent-[#101B35]" />
                  {t("Remember me")}
                </label>
                <button type="button" disabled={busy} onClick={sendPasswordReset} className="font-medium transition hover:text-[#145DFF] disabled:opacity-50">{t("Forgot Password?")}</button>
              </div>
            )}

            <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-600"><input checked={termsAccepted} onChange={event => setTermsAccepted(event.target.checked)} type="checkbox" required className="mt-1 size-4 shrink-0 rounded border-slate-300 accent-[#101B35]" /><span>{t("I agree to the")} <Link href="/policies/terms-of-service" className="font-semibold text-[#145DFF] underline">{t("Terms of Service")}</Link> {t("and")} <Link href="/policies/privacy" className="font-semibold text-[#145DFF] underline">{t("Privacy Policy")}</Link>.</span></label>

            <button type="submit" disabled={busy} className="mt-1 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#101B35] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(16,27,53,0.12)] transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:min-h-12 sm:py-3">
              {busy ? t("Please wait…") : t(isSignup ? "Create Account" : "Login")}
            </button>
            {notice && <p role="status" aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">{notice}</p>}
            {verificationPending && <button type="button" disabled={busy} onClick={resendVerification} className="w-full rounded-full border border-[#101B35]/15 px-4 py-2.5 text-xs font-semibold text-[#101B35] hover:bg-slate-50 disabled:opacity-50">{t("Resend verification email")}</button>}
          </form>

          {mfaPending && <form onSubmit={verifyMfa} className="space-y-3"><label className="block text-xs font-medium text-slate-600">{t("SMS verification code")}<input value={mfaCode} onChange={event => setMfaCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} className="mt-2 h-11 w-full rounded-full bg-[#F2F2F6] px-4 text-sm" /></label><button disabled={busy} className="w-full rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? t("Please wait…") : t("Verify and continue")}</button><button type="button" disabled={busy} onClick={async () => { if (!mfaContainer.current) return; setBusy(true); try { await firebaseResendMfaSignIn(mfaContainer.current); setNotice(t("A new verification code was sent.")); } catch (error) { setNotice(error instanceof Error ? error.message : t("The code could not be sent.")); } finally { setBusy(false); } }} className="w-full text-xs font-semibold text-[#145DFF] disabled:opacity-50">{t("Resend code")}</button></form>}
          <div ref={mfaContainer} aria-hidden="true" />

          <>
              <div className="my-4 flex items-center gap-3 text-[11px] text-slate-400 sm:my-6 lg:my-4"><span className="h-px flex-1 bg-slate-200" />{t("Or continue with")}<span className="h-px flex-1 bg-slate-200" /></div>
              <div className="grid grid-cols-1 gap-3">
                <button type="button" disabled={busy} onClick={signInWithProvider} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#F2F2F6] px-3 text-sm font-medium text-slate-700 transition hover:bg-[#E9EAF0] disabled:opacity-50">
                  <svg viewBox="0 0 48 48" className="size-4" aria-hidden="true"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.5-.4-3.7H24v7h11.2c-.2 1.8-1.4 4.5-4 6.3l-.1.3 5.8 4.5.4.1c3.9-3.6 6.3-8.9 6.3-14.5Z"/><path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.4-4.9l-6.4-5c-1.7 1.2-4 2-7 2-5.4 0-10-3.6-11.6-8.5l-.3.1-6 4.7-.1.3C9.3 39.5 16.1 44 24 44Z"/><path fill="#4CAF50" d="M12.4 27.6a12.4 12.4 0 0 1 0-7.2l-.1-.4-6.1-4.8-.2.1a20 20 0 0 0 0 17.4l6.4-5.1Z"/><path fill="#1976D2" d="M24 12.1c3.8 0 6.4 1.6 7.9 3l5.8-5.7C34.1 6.2 29.5 4 24 4 16.1 4 9.3 8.5 6 15.3l6.4 5.1c1.6-4.8 6.2-8.3 11.6-8.3Z"/></svg>
                  Google
                </button>
              </div>
          </>

          <p className="mt-4 text-center text-xs text-slate-500 sm:mt-6 lg:mt-4">
            {t(isSignup ? "Already have an account?" : "You’re new in here?")} {" "}
            <a href={isSignup ? "/login" : "/signup"} className="font-semibold text-[#145DFF] transition hover:text-[#101B35]">{t(isSignup ? "Log In" : "Create Account")}</a>
          </p>
          <Link href="/" className="mx-auto mt-3 flex w-fit items-center gap-1.5 text-[11px] font-semibold text-slate-400 transition hover:text-[#145DFF] sm:mt-5 lg:mt-3">
            <ArrowLeft size={13} aria-hidden="true" /> {t("Return to Home")} <ArrowRight size={13} aria-hidden="true" />
          </Link>
          </div>
        </section>
      </main>
    </>
  );
}
