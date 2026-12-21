"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, FileText, House, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const forms = [
  { id: "I-130", title: "Petition for Alien Relative", icon: House },
  { id: "I-485", title: "Application to Register Permanent Residence or Adjust Status", icon: FileText },
  { id: "N-400", title: "Application for Naturalization", icon: ShieldCheck },
];

export default function ImmigrationServices() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState("");
  const [path, setPath] = useState<"information" | "appointment" | null>(null);
  const [answers, setAnswers] = useState("");
  const [consent, setConsent] = useState(false);
  const [signature, setSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [calendar, setCalendar] = useState<string | null>(null);
  const [fee, setFee] = useState<number | null>(null);
  const [paidForms, setPaidForms] = useState<string[]>([]);
  useEffect(() => {
    const saved = window.sessionStorage.getItem("jge-immigration-form");
    if (saved && forms.some((form) => form.id === saved)) setSelected(saved);
    const refresh = () => fetch("/api/immigration/status", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      setSignedIn(true);
      setCalendar(data.calendarUrl ?? null);
      setFee(data.feeCents ?? null);
      setPaidForms((data.requests ?? []).filter((item: { status: string }) => item.status === "paid").map((item: { form_id: string }) => item.form_id));
    }).catch(() => {});
    void refresh();
    const checking = new URLSearchParams(window.location.search).get("payment") === "checking";
    const timer = checking ? window.setInterval(() => { void refresh(); }, 3000) : undefined;
    const stop = checking ? window.setTimeout(() => window.clearInterval(timer), 30000) : undefined;
    return () => { window.clearInterval(timer); window.clearTimeout(stop); };
  }, []);
  const selectForm = (id: string) => {
    setSelected(id);
    setPath(null);
    setConsent(false);
    setSignature("");
    setAnswers("");
    setMessage("");
    window.sessionStorage.setItem("jge-immigration-form", id);
  };
  async function submit() {
    if (!path || !consent) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/immigration", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: selected, path, answers, consent, signature }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to submit.");
      if (data.checkoutUrl) { window.location.assign(data.checkoutUrl); return; }
      setMessage(t("Your information was received."));
      setAnswers(""); setConsent(false); setSignature(""); setPath(null);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to submit."); }
    finally { setBusy(false); }
  }
  return (
    <main className="relative isolate min-h-screen overflow-hidden border-t-2 border-[#145DFF] bg-[#F7F8FB] px-4 pb-20 pt-32 sm:px-8 sm:pt-36 lg:pb-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(20,93,255,0.12),transparent_48%)]" />
      <div className="mx-auto max-w-[1240px]">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-heading text-3xl font-extrabold tracking-[-0.045em] text-[#145DFF] sm:text-4xl lg:text-[3.5rem]">{t("Immigration Services")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">{t("Administrative form preparation based on information you provide. JGE does not offer legal advice or immigration representation.")}</p>
        </header>
        <div className="mt-9 grid gap-4 sm:mt-12 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {forms.map((form, index) => {
            const Icon = form.icon;
            return (
              <article key={form.id} className="flex flex-col rounded-3xl border border-white bg-white p-2 shadow-[0_12px_30px_rgba(16,27,53,0.08)] ring-1 ring-slate-200/80 transition-shadow hover:shadow-[0_18px_40px_rgba(16,27,53,0.12)] sm:rounded-[2rem] sm:p-3">
                <div className={`flex flex-1 flex-col rounded-[1.35rem] p-5 sm:p-6 ${index === 1 ? "bg-gradient-to-br from-[#DCEBFF] to-[#C7DCFA]" : "bg-[#F0F1F3]"}`}>
                  <span className="grid size-10 place-items-center rounded-full bg-white/80 text-[#145DFF]"><Icon size={20} aria-hidden="true" /></span>
                  <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#101B35]">{form.id}</h2>
                  <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">{t(form.title)}</p>
                  <button type="button" aria-pressed={selected === form.id} onClick={() => selectForm(form.id)} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-4 text-sm font-bold text-white transition hover:bg-[#145DFF] focus-visible:ring-2 focus-visible:ring-[#145DFF]">
                    {t("Select Form")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {selected && <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-[#101B35]">{t("Selected form")}: {selected}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" aria-pressed={path === "information"} onClick={() => setPath("information")} className="rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-[#101B35]">{t("Submit My Information")}</button>
            <button type="button" aria-pressed={path === "appointment"} onClick={() => setPath("appointment")} className="rounded-full border border-slate-300 px-4 py-3 text-sm font-semibold text-[#101B35]">{t("Book an Online Appointment")}</button>
          </div>
          {path && (!signedIn ? <Link href="/login?next=/immigration-services" className="mt-4 inline-block rounded-full bg-[#101B35] px-5 py-3 text-white">{t("Log In")}</Link> :
            <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
              {path === "information" && <label className="block text-sm font-semibold text-[#101B35]">{t("Your written information")}
                <textarea required maxLength={12000} rows={6} value={answers} onChange={(event) => setAnswers(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-300 p-3 font-normal" />
              </label>}
              {path === "appointment" && <p className="text-sm text-slate-600">{fee === null ? t("Appointment payment is not configured yet. Please contact JGE.") : `${t("Preparation fee")}: ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(fee / 100)}`}</p>}
              <label className="flex items-start gap-3 text-sm leading-6 text-slate-700"><input required type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1.5" />
                {t("I understand JGE provides administrative form preparation only and cannot give legal advice or represent me.")}</label>
              <label className="block text-sm font-semibold text-[#101B35]">{t("Type your full name to acknowledge")}
                <input required minLength={2} maxLength={160} value={signature} onChange={(event) => setSignature(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-300 p-3 font-normal" />
              </label>
              <button disabled={busy || (path === "appointment" && fee === null)} className="rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? t("Please wait…") : path === "information" ? t("Submit My Information") : t("Continue to payment")}</button>
            </form>)}
          {message && <p role="status" className="mt-4 text-sm text-slate-700">{message}</p>}
        </section>}
        {calendar && paidForms.length > 0 && <section className="mt-6"><p className="text-sm text-slate-600">{t("Payment confirmed")}: {paidForms.join(", ")}</p><a href={calendar} target="_blank" rel="noreferrer" className="mt-2 inline-block rounded-full bg-[#101B35] px-5 py-3 font-bold text-white">{t("Open Google Calendar booking")}</a></section>}
        <aside className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-[#101B35] px-6 py-6 text-white sm:px-9">
          <h2 className="text-lg font-bold">{t("Immigration Services Policies")}</h2>
          <Link href="/policies#immigration" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#101B35] hover:bg-[#FFD166]">{t("Policies")} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>
      </div>
    </main>
  );
}
