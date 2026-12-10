"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, FileText, LockKeyhole } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const forms = [
  { id: "I-130", label: "I-130 | Petition for Alien Relative" },
  { id: "I-485", label: "I-485 | Application to Register Permanent Residence or Adjust Status" },
  { id: "N-400", label: "N-400 | Application for Naturalization" },
];

export default function ImmigrationServices() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section className="relative isolate min-h-[70vh] overflow-hidden bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(20,93,255,0.09),transparent_55%)]" />
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">JGE <span className="text-slate-300">/</span> {t("Immigration Services")}</p>
          <h1 className="mt-4 font-heading text-4xl font-semibold tracking-[-0.05em] text-[#101B35] sm:text-6xl">{t("Immigration Services")}</h1>
          <div role="status" className="mt-6 rounded-2xl border border-[#E3B341]/40 bg-[#FFF9E9] px-5 py-4 text-sm leading-6 text-[#594617]">
            <p className="font-bold">{t("Immigration form assistance is not available yet. The service is being reviewed before launch.")}</p>
          </div>
          <Link href="/policies#immigration" className="mt-4 inline-flex text-sm font-semibold text-[#145DFF] underline underline-offset-4">{t("Immigration Services Policies")}</Link>
        </header>

        <h2 className="mb-5 mt-12 text-sm font-bold uppercase tracking-[0.14em] text-slate-500">{t("Choose a form")}</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {forms.map((form) => {
            const isSelected = selected === form.id;
            return (
              <article key={form.id} className={`flex min-h-56 flex-col rounded-[1.5rem] border bg-white p-6 shadow-[0_12px_35px_rgba(16,27,53,0.06)] transition ${isSelected ? "border-[#145DFF] ring-2 ring-[#145DFF]/15" : "border-slate-200"}`}>
                <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#145DFF]"><FileText size={20} aria-hidden="true" /></div>
                <h3 className="font-heading text-lg font-bold leading-snug text-[#101B35]">{t(form.label)}</h3>
                <button type="button" onClick={() => setSelected(form.id)} aria-pressed={isSelected} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 text-sm font-bold text-white transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2">
                  {isSelected ? <><Check size={16} aria-hidden="true" />{t("Selected form")}</> : t("Select Form")}
                </button>
              </article>
            );
          })}
        </div>

        {selected && (
          <section aria-live="polite" className="mt-8 rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <p className="font-bold text-[#101B35]">{t("Selected form")}: <span className="text-[#145DFF]">{selected}</span></p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {["Submit My Information", "Book an Online Appointment"].map((action) => (
                <button key={action} type="button" disabled className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-full bg-slate-200 px-5 text-sm font-bold text-slate-500" title={t("These actions are disabled while the immigration service is under review.")}>
                  <LockKeyhole size={15} aria-hidden="true" />{t(action)}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{t("These actions are disabled while the immigration service is under review.")}</p>
          </section>
        )}
      </div>
    </section>
  );
}
