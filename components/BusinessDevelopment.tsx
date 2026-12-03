"use client";

import {
  ArrowUpRight,
  Building2,
  CircleDollarSign,
  CreditCard,
  ReceiptText,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import LimbizText from "@/components/LimbizText";

const areas = [
  {
    number: "01",
    title: "Business Structure",
    description: "Formation, structure, and business registration.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Personal & Business Credit",
    description: "Guidance for building personal and business credit.",
    icon: CreditCard,
  },
  {
    number: "03",
    title: "Personal & Business Funding",
    description: "Preparation and options for business funding.",
    icon: CircleDollarSign,
  },
  {
    number: "04",
    title: "Personal & Business Taxes",
    description: "Personal and business tax preparation.",
    icon: ReceiptText,
  },
];

export default function BusinessDevelopment() {
  const { t } = useLanguage();
  return (
    <section
      id="business-development"
      className="relative isolate scroll-mt-28 overflow-hidden border-t-2 border-[#145DFF] bg-[#0B1730] px-4 py-16 sm:px-8 sm:py-20 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-16 -z-10 size-[34rem] rounded-full bg-blue-50 blur-3xl"
      />
      <div className="mx-auto max-w-[1180px]">
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <h2 className="max-w-xl font-heading text-3xl font-extrabold leading-[1.08] tracking-[-0.045em] text-white sm:text-4xl lg:text-5xl">
              {t("Business Development")}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-blue-100/70 sm:text-base sm:leading-7 lg:justify-self-end lg:pb-1 lg:text-lg">
            <LimbizText text={t("Explore business services from LIMBIZ™—from setting up a business to preparing for its next stage.")} />
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:mt-12 lg:gap-5">
          {areas.map((area, index) => {
            const Icon = area.icon;
            const cardTone = [
              "border-white/10 bg-[#14264B] text-white shadow-[0_18px_40px_rgba(0,0,0,0.2)]",
              "border-[#145DFF] bg-[#145DFF] text-white shadow-[0_18px_40px_rgba(20,93,255,0.24)]",
              "border-slate-200 bg-[#F1F4F8] text-[#101B35] shadow-[0_18px_40px_rgba(0,0,0,0.12)]",
              "border-white bg-white text-[#101B35] shadow-[0_18px_40px_rgba(0,0,0,0.12)]",
            ][index];
            const iconTone = index < 2
              ? "bg-white/15 text-white ring-white/10"
              : "bg-[#101B35] text-white ring-[#101B35]/10";
            const descriptionTone = index < 2 ? "text-blue-50/80" : "text-slate-600";
            return (
              <article
                key={area.number}
                className={`group min-h-40 overflow-hidden rounded-2xl border p-5 transition duration-300 hover:shadow-[0_24px_55px_rgba(0,0,0,0.2)] sm:min-h-44 sm:rounded-[1.4rem] sm:p-6 lg:min-h-48 lg:p-7 ${cardTone}`}
              >
                <div className="flex h-full flex-col items-start">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-full ring-1 transition duration-300 group-hover:scale-105 ${iconTone}`}>
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold tracking-tight">{t(area.title)}</h3>
                  <p className={`mt-1.5 max-w-md text-sm leading-5 ${descriptionTone}`}>{t(area.description)}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-blue-300/20 bg-gradient-to-r from-[#145DFF] to-[#2458db] px-5 py-6 text-center shadow-[0_14px_36px_rgba(4,25,68,0.24)] sm:mt-8 sm:flex-row sm:gap-5 sm:rounded-[1.75rem] sm:px-8 sm:py-7 sm:text-left">
          <div>
            <p className="text-lg font-extrabold text-white"><LimbizText text={t("Build your next step with LIMBIZ™")} /></p>
            <p className="mt-1 text-sm text-blue-100/75"><LimbizText text={t("Visit the official LIMBIZ™ website to explore its services.")} /></p>
          </div>
          <a
            href="https://limbiz-test.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#101B35] transition hover:bg-[#FFD166] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101B35]"
          >
            {t("Explore LIMBIZ™ Services")}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
