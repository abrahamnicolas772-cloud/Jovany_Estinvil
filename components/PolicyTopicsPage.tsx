"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import topics from "@/lib/policy-topics.json";
import type { PolicyTopics } from "@/lib/policy-catalog";

export default function PolicyTopicsPage({ title, ids }: { title: string; ids: string[] }) {
  const { language, t } = useLanguage();
  const entries = (topics as PolicyTopics)[language].filter((topic) => ids.includes(topic.id));
  return (
    <main className="relative isolate min-h-screen overflow-hidden border-t-2 border-[#145DFF] bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(20,93,255,0.12),transparent_48%)]" />
      <article className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 bg-gradient-to-br from-white to-[#EDF3FF] p-6 sm:p-10">
          <Link href="/policies" className="text-sm font-semibold text-[#145DFF] hover:underline">{t("Policies")}</Link>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-[-0.045em] text-[#145DFF] sm:text-5xl">{t(title)}</h1>
        </header>
        <div className="divide-y divide-slate-100 px-6 sm:px-10">
          {entries.map((topic) => (
            <section key={topic.id} className="py-6 sm:py-8">
              <h2 className="text-xl font-bold text-[#101B35]">{topic.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{topic.body}</p>
            </section>
          ))}
        </div>
        <footer className="border-t border-slate-100 px-6 py-5 sm:px-10">
          {ids.includes("G15") ? (
            <a href="mailto:services@speakwithjovany.com?subject=Complaint" className="font-semibold text-[#145DFF] hover:underline">{t("Send a Message")}</a>
          ) : (
            <Link href="/contact" className="font-semibold text-[#145DFF] hover:underline">{t("Contact")}</Link>
          )}
        </footer>
      </article>
    </main>
  );
}
