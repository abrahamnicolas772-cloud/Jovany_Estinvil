"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const sections = [
  { id: "general", label: "General Policies" },
  { id: "tax", label: "Tax Preparation Policies" },
  { id: "business", label: "Business Development Policies" },
  { id: "immigration", label: "Immigration Services Policies" },
];

export default function PoliciesDraft() {
  const { t } = useLanguage();
  const [openSection, setOpenSection] = useState<string | null>(null);

  return (
    <section className="min-h-[65vh] bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">JGE <span className="text-slate-300">/</span> {t("Policies")}</p>
        <h1 className="mt-4 font-heading text-4xl font-semibold tracking-[-0.05em] text-[#101B35] sm:text-6xl">{t("Policies")}</h1>
        <div role="status" className="mt-6 rounded-2xl border border-[#E3B341]/40 bg-[#FFF9E9] p-5 text-sm leading-6 text-[#594617]">
          <p className="font-bold">{t("Draft for legal and operational review")}</p>
          <p className="mt-1">{t("The four policy sections are being checked against the source document before publication.")}</p>
        </div>
        <div className="mt-8 space-y-3">
          {sections.map((section) => {
            const expanded = openSection === section.id;
            return (
              <section key={section.id} id={section.id} className="scroll-mt-32 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button type="button" aria-expanded={expanded} onClick={() => setOpenSection(expanded ? null : section.id)} className="flex min-h-16 w-full items-center justify-between gap-4 px-5 text-left text-base font-bold text-[#101B35] sm:px-6">
                  <span className="flex items-center gap-3"><FileText size={18} className="text-[#145DFF]" aria-hidden="true" />{t(section.label)}</span>
                  <ChevronDown size={18} className={`shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {expanded && <div className="border-t border-slate-100 px-5 py-4 text-sm leading-6 text-slate-600 sm:px-6">{t("The four policy sections are being checked against the source document before publication.")}</div>}
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
