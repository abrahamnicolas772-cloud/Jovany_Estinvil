"use client";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import content from "@/lib/about-content.json";

export default function AboutSection({ heading = "h1" }: { heading?: "h1" | "h2" }) {
  const { language } = useLanguage();
  const c = content[language];
  const Heading = heading;
  const full = heading === "h1";
  return (
    <section id="about" className={`relative isolate overflow-hidden border-t-2 border-[#145DFF] bg-[#F7F9FC] px-5 pb-20 sm:px-8 ${full ? "pt-32 sm:pt-36" : "pt-16 sm:pt-20"}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_15%,rgba(20,93,255,0.10),transparent_52%)]" />
      <article className="mx-auto w-full max-w-5xl rounded-[2rem] border border-slate-200 bg-white p-7 text-center shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:p-12">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">JGE</p>
        <Heading className="mt-5 font-heading text-4xl font-extrabold tracking-[-0.05em] text-[#101B35] sm:text-6xl">{c.title}</Heading>
        <p className="mt-4 text-sm font-semibold leading-6 text-[#145DFF] sm:text-base">{c.roles}</p>
        <p className="mt-6 text-lg leading-8 text-slate-700">{c.intro}</p>
        <p className="mt-4 leading-7 text-slate-600">{c.education}</p>
        {full ? <>
          <section className="mt-10 border-t border-slate-200 pt-8">
            <h2 className="font-heading text-2xl font-bold text-[#101B35]">{c.services}</h2>
            <p className="mt-3 text-slate-600">{c.serviceIntro}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">{c.items.map((item) => <p key={item} className="rounded-2xl bg-[#F0F5FF] p-5 text-sm leading-6 text-[#101B35]">{item}</p>)}</div>
          </section>
          <section className="mt-10"><h2 className="font-heading text-2xl font-bold text-[#101B35]">{c.author}</h2><p className="mt-3 leading-7 text-slate-600">{c.book}</p><p className="mt-3 leading-7 text-slate-600">{c.promotion}</p></section>
          <section className="mt-10 rounded-2xl bg-[#101B35] p-6 text-white sm:p-8"><h2 className="font-heading text-2xl font-bold">{c.mission}</h2><p className="mt-3 leading-7 text-blue-50">{c.missionText}</p><p className="mt-3 leading-7 text-blue-50">{c.vision}</p></section>
          <section className="mt-10"><h2 className="font-heading text-2xl font-bold text-[#101B35]">{c.values}</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{c.list.map((value) => <li key={value} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#101B35]">{value}</li>)}</ul></section>
          <section className="mt-10"><h2 className="font-heading text-2xl font-bold text-[#101B35]">{c.founder}</h2><p className="mt-3 leading-7 text-slate-600">{c.belief}</p><p className="mt-3 font-bold text-[#145DFF]">Don’t Just Create It, Structure It™.</p><a href="https://www.limbiz.us" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex font-semibold text-[#145DFF] underline underline-offset-4">{c.learn} · LIMBIZ™ ↗</a></section>
          <aside className="mt-10 border-t border-slate-200 pt-6"><h2 className="font-bold text-[#101B35]">{c.disclaimer}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{c.legal}</p></aside>
        </> : <Link href="/about" className="mt-6 inline-flex rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white hover:bg-[#145DFF]">{c.more} →</Link>}
      </article>
    </section>
  );
}
