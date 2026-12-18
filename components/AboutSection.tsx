"use client";

import { useLanguage } from "@/lib/i18n";

export default function AboutSection({ heading = "h1" }: { heading?: "h1" | "h2" }) {
  const { t } = useLanguage();
  const Heading = heading;
  return (
    <section id="about" className="relative isolate flex min-h-[65vh] items-center overflow-hidden border-t-2 border-[#145DFF] bg-[#F7F9FC] px-5 pb-20 pt-32 sm:px-8 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_15%,rgba(20,93,255,0.10),transparent_52%)]" />
      <article className="mx-auto w-full max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-7 shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:p-12">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#145DFF]">JGE <span className="text-slate-300">/</span> {t("About")}</p>
        <Heading className="mt-5 font-heading text-4xl font-extrabold tracking-[-0.05em] text-[#101B35] sm:text-6xl">{t("About Jovany G. Estinvil")}</Heading>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">{t("Jovany G. Estinvil is the Tax Preparer and Business Consultant presented on this website and the founder of LIMBIZ™.")}</p>
        <a href="https://limbiz.us" target="_blank" rel="noreferrer" className="mt-5 inline-flex font-semibold text-[#145DFF] underline underline-offset-4">LIMBIZ™ ↗</a>
      </article>
    </section>
  );
}
