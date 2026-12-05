"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Globe2 } from "lucide-react";
import { useEffect } from "react";
import { useLanguage, type Language } from "@/lib/i18n";
import { policyCopy, policyRoutes, type PolicyId } from "@/lib/policies";

const languageOptions: { code: Language; labels: Record<Language, string> }[] = [
  { code: "fr", labels: { fr: "Français", ht: "Franse", en: "French", es: "Francés" } },
  { code: "ht", labels: { fr: "Créole haïtien", ht: "Kreyòl ayisyen", en: "Haitian Creole", es: "Criollo haitiano" } },
  { code: "en", labels: { fr: "Anglais", ht: "Anglè", en: "English", es: "Inglés" } },
  { code: "es", labels: { fr: "Espagnol", ht: "Panyòl", en: "Spanish", es: "Español" } },
];

const policyKeys: PolicyId[] = ["privacy", "terms", "cancellation"];

export default function PolicyPage({ policy }: { policy: PolicyId }) {
  const { language, setLanguage, t } = useLanguage();
  const content = policyCopy[policy][language];

  useEffect(() => {
    document.title = `${content.title} | Jovany G. Estinvil`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", content.sections[0]?.body ?? content.title);
  }, [content]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f6f8fc_0%,#ffffff_55%,#f6f8fc_100%)] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#145DFF]">
          <ArrowLeft size={16} aria-hidden="true" /> {t("Home")}
        </Link>

        <article className="mt-6 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:mt-8">
          <header className="border-b border-slate-100 bg-[radial-gradient(ellipse_at_top_right,rgba(20,93,255,0.10),transparent_48%),linear-gradient(135deg,#fff,#f7f9fd)] px-6 py-8 sm:px-10 sm:py-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">JGE <span className="text-slate-300">/</span> {t("Policies")}</p>
                <h1 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-[-0.045em] text-[#101B35] sm:text-5xl">{content.title}</h1>
                <p className="mt-3 text-sm text-slate-500">Jovany G. Estinvil</p>
              </div>
              <label className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#101B35] shadow-sm focus-within:ring-2 focus-within:ring-[#145DFF]/30">
                <Globe2 size={17} aria-hidden="true" />
                <span className="sr-only">{t("Choose a language")}</span>
                <select
                  aria-label={t("Choose a language")}
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as Language)}
                  className="cursor-pointer appearance-none bg-transparent pr-1 outline-none"
                >
                  {languageOptions.map(({ code, labels }) => <option key={code} value={code}>{code.toUpperCase()} — {labels[language]}</option>)}
                </select>
                <ChevronDown size={14} aria-hidden="true" className="pointer-events-none -ml-1 text-slate-400" />
              </label>
            </div>
          </header>

          <div className="divide-y divide-slate-100 px-6 sm:px-10">
            {content.sections.map(({ heading, body }) => (
              <section key={heading} className="py-6 sm:py-8">
                <h2 className="text-lg font-bold tracking-tight text-[#101B35] sm:text-xl">{heading}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">{body}</p>
              </section>
            ))}
          </div>

          <nav aria-label={t("Policies")} className="border-t border-slate-100 bg-slate-50/80 px-6 py-5 sm:px-10">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-slate-600">
              {policyKeys.map((key) => (
                <li key={key}>
                  <Link href={policyRoutes[key]} aria-current={key === policy ? "page" : undefined} className="transition hover:text-[#145DFF] aria-[current=page]:text-[#145DFF]">
                    {t(key === "privacy" ? "Privacy Policy" : key === "terms" ? "Terms of Service" : "Cancellation & Refund Policy")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </div>
    </main>
  );
}
