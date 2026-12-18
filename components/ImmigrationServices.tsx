"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, House, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const forms = [
  { id: "I-130", title: "Petition for Alien Relative", icon: House },
  { id: "I-485", title: "Application to Register Permanent Residence or Adjust Status", icon: FileText },
  { id: "N-400", title: "Application for Naturalization", icon: ShieldCheck },
];

export default function ImmigrationServices() {
  const { t } = useLanguage();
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
                  <Link href={`/contact?service=${form.id}`} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-4 text-sm font-bold text-white transition hover:bg-[#145DFF] focus-visible:ring-2 focus-visible:ring-[#145DFF]">
                    {t("Contact us")} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <aside className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-[#101B35] px-6 py-6 text-white sm:px-9">
          <h2 className="text-lg font-bold">{t("Immigration Services Policies")}</h2>
          <Link href="/policies#immigration" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#101B35] hover:bg-[#FFD166]">{t("Policies")} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>
      </div>
    </main>
  );
}
