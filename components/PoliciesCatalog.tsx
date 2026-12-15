"use client";

import { useEffect, useState } from "react";
import { Globe2 } from "lucide-react";
import { useLanguage, type Language } from "@/lib/i18n";
import { immigrationNotice, immigrationNoticeSummary, policyCategories, policyPageCopy, policyVersion, type PolicyTopics } from "@/lib/policy-catalog";

export default function PoliciesCatalog({ preview, version, topics }: { preview: boolean; version?: string; topics: PolicyTopics }) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState<string[]>([]);
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      const category = policyCategories.find((item) => id === item.id || id.startsWith(item.prefix));
      if (category) {
        setOpen((previous) => [...new Set([...previous, category.id, id])]);
        window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  const copy = policyPageCopy[language];
  const toggle = (id: string) => setOpen((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  const revealTopic = (id: string, category: string) => setOpen((previous) => [...new Set([...previous, category, id])]);
  return <main className="bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36">
    <div className="mx-auto max-w-4xl">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#145DFF]">JGE / LIMBIZ™</p>
          <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-[#101B35]"><Globe2 size={17} aria-hidden="true" /><span className="sr-only">Language</span><select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="bg-transparent outline-none">{(["en", "ht", "fr", "es"] as const).map((code) => <option key={code} value={code}>{code.toUpperCase()}</option>)}</select></label>
        </div>
        <h1 className="mt-5 font-heading text-4xl font-semibold tracking-tight text-[#101B35] sm:text-5xl">{copy.title}</h1>
        <p className="mt-3 text-sm text-slate-600">{copy.version} {version ?? policyVersion}</p>
        {preview && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-950">{copy.draft}</p>}
      </header>
      <nav aria-label={copy.contents} className="my-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-[#101B35]">{copy.contents}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{policyCategories.map((category) => <details key={category.id} className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold text-[#101B35]">{category.labels[language]}</summary><div className="mt-2 flex flex-col gap-1">{topics[language].filter((topic) => topic.id.startsWith(category.prefix)).map((topic) => <a key={topic.id} href={`#${topic.id}`} onClick={() => { revealTopic(topic.id, category.id); window.requestAnimationFrame(() => document.getElementById(topic.id)?.scrollIntoView()); }} className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-blue-50">{topic.id} · {topic.title}</a>)}</div></details>)}</div>
      </nav>
      <div className="space-y-4">{policyCategories.map((category) => <section key={category.id} id={category.id} className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2><button type="button" aria-expanded={open.includes(category.id)} onClick={() => toggle(category.id)} className="flex w-full items-center justify-between gap-3 text-left text-xl font-bold text-[#101B35]">{category.labels[language]} <span aria-hidden="true">{open.includes(category.id) ? "−" : "+"}</span></button></h2>
        {open.includes(category.id) && <div className="mt-4 divide-y divide-slate-100">{topics[language].filter((topic) => topic.id.startsWith(category.prefix)).map((topic) => <section key={topic.id} id={topic.id} className="scroll-mt-28 py-3">
          <h3><button type="button" aria-expanded={open.includes(topic.id)} onClick={() => toggle(topic.id)} className="flex w-full items-start justify-between gap-3 text-left text-sm font-semibold text-[#101B35]">{topic.id} · {topic.title}<span aria-hidden="true">{open.includes(topic.id) ? "−" : "+"}</span></button></h3>
          {open.includes(topic.id) && <p className="mt-2 text-sm leading-7 text-slate-600">{topic.body}</p>}
        </section>)}</div>}
      </section>)}</div>
      <section className="mt-6 rounded-2xl border border-slate-300 bg-white p-5 text-sm leading-6 text-[#101B35]"><h2 className="font-bold">{copy.notice}</h2><p className="mt-2">{immigrationNoticeSummary[language]}</p><p className="mt-2 font-semibold">{immigrationNotice.en}</p>{language !== "en" && <p className="mt-2">{immigrationNotice[language]}</p>}</section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-[#101B35]">
        <h2 className="font-bold">Official legal and security references</h2>
        <ul className="mt-3 space-y-2 text-[#145DFF]">{[
          ["Florida Statutes § 501.1391", "https://flsenate.gov/Laws/Statutes/2026/0501.1391"],
          ["IRS § 7216", "https://www.irs.gov/tax-professionals/section-7216-information-center"],
          ["FTC Safeguards Rule", "https://www.ftc.gov/business-guidance/resources/ftc-safeguards-rule-what-your-business-needs-know"],
          ["Florida automatic renewal § 501.165", "https://www.flsenate.gov/Laws/Statutes/2026/501.165"],
          ["Florida Bar Chapter 10", "https://www.floridabar.org/rules/rrtfb/"],
        ].map(([label, href]) => <li key={href}><a href={href} className="underline" target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
      </section>
    </div>
  </main>;
}
