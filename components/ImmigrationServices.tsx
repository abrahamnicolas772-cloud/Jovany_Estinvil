"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const forms = [
  { id: "I-130", title: "Petition for Alien Relative" },
  { id: "I-485", title: "Application to Register Permanent Residence or Adjust Status" },
  { id: "N-400", title: "Application for Naturalization" },
];

export default function ImmigrationServices() {
  const { t } = useLanguage();
  return (
    <main className="min-h-screen bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-heading text-4xl font-semibold text-[#101B35]">{t("Immigration Services")}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">{t("Administrative form preparation based on information you provide. JGE does not offer legal advice or immigration representation.")}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {forms.map((form) => (
            <article key={form.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-bold text-[#101B35]">{form.id}</h2>
              <p className="mb-5 mt-2 text-sm text-slate-600">{t(form.title)}</p>
              <Link href={`/contact?service=${form.id}`} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-4 text-sm font-bold text-white hover:bg-[#145DFF]">
                {t("Contact us")} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
        <Link href="/policies#immigration" className="mt-6 inline-block text-sm font-semibold text-[#145DFF] underline">{t("Immigration Services Policies")}</Link>
      </div>
    </main>
  );
}
