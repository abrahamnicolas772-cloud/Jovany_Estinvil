"use client";

import { useLanguage } from "@/lib/i18n";

// Add only reviews and portraits approved by the client for public display.
const approvedTestimonials: { name: string; quote: string; image?: string }[] = [];

export default function Testimonials() {
  const { t } = useLanguage();
  return <section id="testimonials" className="scroll-mt-28 bg-[#F5F7FB] px-5 py-12 sm:px-8">
    <div className="mx-auto max-w-5xl text-center">
      <h2 className="font-heading text-2xl font-bold text-[#101B35]">{t("Client Testimonials")}</h2>
      {approvedTestimonials.length ? <div className="mt-6 grid gap-4 md:grid-cols-3">{approvedTestimonials.map((review) => <article key={review.name} className="rounded-2xl bg-white p-5 text-sm leading-6 text-slate-600"><p>“{review.quote}”</p><p className="mt-3 font-bold text-[#101B35]">{review.name}</p></article>)}</div> : <a href="/contact" className="mt-3 inline-block text-sm font-semibold text-[#145DFF] underline underline-offset-4">{t("Contact")}</a>}
    </div>
  </section>;
}
