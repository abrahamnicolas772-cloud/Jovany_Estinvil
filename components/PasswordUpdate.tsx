"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n";
import AccountSidePanel from "@/components/AccountSidePanel";

export default function PasswordUpdate() {
  const router = useRouter();
  const { t } = useLanguage();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    if (!isSupabaseConfigured()) {
      setNotice(t("Client login is not configured yet. Please try again later or contact Jovany."));
      setBusy(false);
      return;
    }
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setNotice(error.message);
      setBusy(false);
      return;
    }
    router.replace("/account");
    router.refresh();
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen items-center justify-center bg-[#F6F6F8] px-4 py-24 sm:px-6 lg:py-16">
        <section className="w-full max-w-md rounded-[1.75rem] bg-white p-8 shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:p-10 lg:grid lg:min-h-[450px] lg:max-w-[880px] lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch lg:gap-8 lg:p-8 xl:gap-10 xl:p-9">
          <AccountSidePanel kicker={t("Account security")} title={t("Secure your account.")} description={t("Choose a new password to continue securely.")} />
          <div className="min-w-0 lg:flex lg:flex-col lg:justify-center lg:px-2 lg:py-1">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#145DFF]">JGE Client Portal</p>
          <h1 className="mt-4 font-heading text-3xl font-semibold text-[#101B35]">{t("Set a new password")}</h1>
          <form onSubmit={updatePassword} className="mt-7 space-y-5 lg:mt-5">
            <label className="block text-xs font-medium text-slate-500">
              {t("New password")}
              <input name="password" type="password" autoComplete="new-password" required minLength={8} className="mt-2 h-12 w-full rounded-full bg-[#F2F2F6] px-4 text-sm text-[#101B35] outline-none focus:ring-4 focus:ring-[#145DFF]/10" />
            </label>
            {notice && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">{notice}</p>}
            <button disabled={busy} className="min-h-12 w-full rounded-full bg-[#101B35] px-5 text-sm font-bold text-white transition hover:bg-[#145DFF] disabled:opacity-60">{busy ? t("Please wait…") : t("Update password")}</button>
          </form>
          </div>
        </section>
      </main>
    </>
  );
}
