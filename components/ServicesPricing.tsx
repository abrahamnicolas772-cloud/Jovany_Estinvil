"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CircleHelp,
  UserRound,
} from "lucide-react";

const services = [
  {
    name: "Personal Tax Return",
    value: "personal-tax-return",
    price: "From $___",
    action: "Select",
    description: "For individuals and couples preparing a personal federal tax return.",
    icon: UserRound,
    inclusions: [
      "Review of your income documents, including W-2s",
      "Preparation of your federal individual or joint tax return",
      "Review of your filing status, dependents, deductions, and credits",
      "Final review with you before filing",
    ],
  },
  {
    name: "Self-Employed & Freelance",
    value: "self-employed-freelance",
    price: "From $___",
    action: "Select",
    description: "For freelancers and independent workers reporting self-employment income.",
    icon: BriefcaseBusiness,
    inclusions: [
      "Review of your freelance income, including 1099 forms and client payments",
      "Review of business expenses using the records you provide",
      "Preparation of your personal federal return, including self-employment income and expenses",
      "Final review of your return and self-employment tax with you",
    ],
  },
  {
    name: "Business Tax Return",
    value: "business-tax-return",
    price: "Custom pricing",
    action: "Request a Quote",
    description: "For businesses that need a separate federal business tax return.",
    icon: Building2,
    inclusions: [
      "Your quote will specify which services are included",
      "Review of your business type and filing needs",
      "Review of the financial statements and records you provide",
      "Preparation of the separate federal business return listed in your quote",
      "Final review of the return with you before filing",
    ],
  },
];

type Answer = "yes" | "no" | "unsure";

const answerOptions: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

export default function ServicesPricing() {
  const { t } = useLanguage();
  const [separateBusinessReturn, setSeparateBusinessReturn] = useState<Answer | null>(null);
  const [selfEmployed, setSelfEmployed] = useState<Answer | null>(null);

  const needsHelp = separateBusinessReturn === "unsure" || selfEmployed === "unsure";
  const hasRecommendation = separateBusinessReturn !== null && selfEmployed !== null && !needsHelp;
  const recommendedService = separateBusinessReturn === "yes"
    ? "Business Tax Return"
    : selfEmployed === "yes"
      ? "Self-Employed & Freelance"
      : "Personal Tax Return";
  const recommendedValue = separateBusinessReturn === "yes"
    ? "business-tax-return"
    : selfEmployed === "yes"
      ? "self-employed-freelance"
      : "personal-tax-return";

  return (
    <section id="services" className="relative isolate scroll-mt-28 overflow-hidden border-t-2 border-[#145DFF] bg-[#F7F8FB] px-4 py-16 sm:px-8 sm:py-20 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-15"
        style={{ backgroundImage: "url('/Back image.jpg')" }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[-20rem] z-0 h-[42rem] w-[70rem] -translate-x-1/2 rounded-full bg-blue-100/70 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-[1240px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:mt-5 sm:text-4xl lg:text-[3.5rem]">
            {t("Services")} <span className="font-medium text-slate-400">&amp;</span> <span className="text-[#145DFF]">{t("Pricing")}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:mt-5 sm:text-base sm:leading-7 lg:text-lg">
            {t("Thoughtful tax preparation for individuals, independent workers, and businesses.")}
          </p>
        </div>

        <div className="mt-9 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            const serviceId = service.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

            return (
              <article
                key={service.name}
                id={serviceId}
                className={`group relative flex h-full flex-col rounded-3xl border border-white/90 bg-white p-2 shadow-[0_12px_30px_rgba(16,27,53,0.08)] ring-1 ring-slate-200/80 transition duration-300 hover:shadow-[0_18px_40px_rgba(16,27,53,0.12)] sm:rounded-[2rem] sm:p-3 ${index === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`}
              >
                <div className={`rounded-[1.35rem] px-4 pb-4 pt-3.5 sm:rounded-[1.45rem] sm:px-6 sm:pb-6 sm:pt-4 ${index === 1 ? "bg-gradient-to-br from-[#DCEBFF] to-[#C7DCFA]" : "bg-[#F0F1F3]"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-white/80 bg-white/90 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#25324A]">
                      {t(index === 0 ? "Personal" : index === 1 ? "Independent" : "Business")}
                    </span>
                    <span className="grid size-9 place-items-center rounded-full bg-white/70 text-[#145DFF]">
                      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 min-h-12 text-xl font-extrabold leading-tight tracking-[-0.035em] text-[#101B35]">{t(service.name)}</h3>
                  <p className="mt-3 flex items-baseline gap-1 text-[#101B35]">
                    {service.price === "Custom pricing" ? (
                      <span className="text-[1.7rem] font-extrabold tracking-[-0.05em]">{t("Custom")}</span>
                    ) : (
                      <><span className="text-xs font-semibold text-slate-600">{t("From")}</span><span className="text-[1.8rem] font-extrabold tracking-[-0.06em]">$___</span></>
                    )}
                    {service.price !== "Custom pricing" && <span className="text-xs font-semibold text-slate-600">{t("per return")}</span>}
                  </p>
                  <p className="mt-2 min-h-10 text-xs leading-5 text-slate-600">{t(service.description)}</p>
                  <a
                    href={`/book?service=${service.value}`}
                    aria-label={`${t(service.action)}: ${t(service.name)}`}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_rgba(16,27,53,0.18)] transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2"
                  >
                    {t(service.action)}<ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
                <div className="flex-1 px-4 pb-5 pt-5 sm:px-5">
                  <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">{t("What’s included")}</p>
                  <ul className="space-y-3">
                    {service.inclusions.map((item) => (
                      <li key={item} className="flex gap-2.5 text-xs leading-5 text-slate-700">
                        <Check size={14} className="mt-0.5 shrink-0 text-[#145DFF]" aria-hidden="true" />
                        <span>{t(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <div className="relative mt-5 overflow-hidden rounded-3xl border border-[#263c69] bg-gradient-to-br from-[#101B35] via-[#14264b] to-[#182d57] px-5 py-6 text-white shadow-[0_14px_36px_rgba(16,27,53,0.16)] sm:mt-6 sm:rounded-[1.75rem] sm:px-9 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-[#145DFF]/25 blur-3xl" />
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div className="relative">
              <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/10 text-[#FFD166]">
                <CircleHelp size={21} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-2xl font-extrabold tracking-tight">{t("Help Me Choose")}</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-blue-100/75">
                {t("Answer two quick questions and we’ll suggest a service to explore.")}
              </p>
            </div>

            <div className="relative space-y-5">
              <fieldset>
                <legend className="text-sm font-bold text-white">{t("Do you need a separate business tax return?")}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {answerOptions.map((option) => (
                    <button
                      key={`business-${option.value}`}
                      type="button"
                      aria-pressed={separateBusinessReturn === option.value}
                      onClick={() => setSeparateBusinessReturn(option.value)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] ${separateBusinessReturn === option.value ? "border-white bg-white text-[#101B35]" : "border-white/20 bg-white/5 text-blue-50 hover:border-white/50 hover:bg-white/10"}`}
                    >
                      {t(option.label)}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-bold text-white">{t("Do you work for yourself?")}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {answerOptions.map((option) => (
                    <button
                      key={`self-employed-${option.value}`}
                      type="button"
                      aria-pressed={selfEmployed === option.value}
                      onClick={() => setSelfEmployed(option.value)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] ${selfEmployed === option.value ? "border-white bg-white text-[#101B35]" : "border-white/20 bg-white/5 text-blue-50 hover:border-white/50 hover:bg-white/10"}`}
                    >
                      {t(option.label)}
                    </button>
                  ))}
                </div>
              </fieldset>

              {needsHelp && (
                <p className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm leading-6 text-blue-50">
                  {t("No problem.")} <a href="mailto:services@speakwithjovany.com?subject=Help%20choosing%20a%20tax%20service" className="font-bold text-[#FFD166] underline underline-offset-2">{t("Contact us")}</a> {t("and we’ll help you choose.")}
                </p>
              )}

              {hasRecommendation && (
                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/10 p-5 text-white backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFD166]">{t("Suggested service")}</p>
                    <p className="mt-1 text-lg font-extrabold">{t(recommendedService)}</p>
                  </div>
                  <a href={`/book?service=${recommendedValue}`} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#101B35] transition hover:bg-[#FFD166]">
                    {t("Explore service")} <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mx-auto mt-7 max-w-3xl border-t border-slate-200 pt-4 text-center text-xs leading-5 text-slate-500">
          {t("Pricing shown as “From $___” is awaiting confirmation. Listed services describe federal tax preparation; any state return or additional service should be priced and approved separately before payment.")}
        </p>
      </div>
    </section>
  );
}
