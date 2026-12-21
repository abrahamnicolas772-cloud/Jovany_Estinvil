"use client";

import { BriefcaseBusiness, Building2, FileText, Video } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const trustPoints = [
  { label: "Personal Tax Returns", icon: FileText },
  { label: "Self-Employed", icon: BriefcaseBusiness },
  { label: "Business Returns", icon: Building2 },
  { label: "Virtual Appointments", icon: Video },
];

export default function TrustBar() {
  const { t } = useLanguage();
  return (
    <section aria-label={t("Tax services and appointment options")} className="relative z-20 -mt-20 w-full overflow-hidden border-t-2 border-[#145DFF] bg-white py-5 sm:-mt-24 sm:py-6">
      <div className="mb-4 text-center text-[9px] font-extrabold uppercase tracking-[0.22em] text-slate-400 sm:text-[10px]">
        {t("Tax support for your next step")}
      </div>
      <div className="overflow-hidden">
        <div className="flex w-max animate-trust-marquee">
          {Array.from({ length: 8 }, (_, copy) => (
            <ul key={copy} aria-hidden={copy > 0} className="flex w-max shrink-0 items-center gap-4 py-1 pr-4 sm:gap-7 sm:pr-7">
              {trustPoints.map(({ label, icon: Icon }) => (
                <li key={`${copy}-${label}`} className="flex items-center gap-2.5 whitespace-nowrap text-xs font-extrabold tracking-tight text-[#101B35] sm:text-sm">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#EEF4FF] text-[#145DFF]">
                    <Icon size={17} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span>{t(label)}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
