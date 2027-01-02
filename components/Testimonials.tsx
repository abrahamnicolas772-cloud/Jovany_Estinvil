"use client";

import { ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";

// Publish a quote only after the client has provided and authorized it.
const testimonials: { name: string; quote?: string; role?: string; image?: string }[] = [
  { name: "Sarah M. Johnson", role: "Small Business Owner", image: "/testimonials/sarah.jpg", quote: "The entire tax preparation process was smooth and stress-free. Everything was explained clearly, and I felt confident knowing my finances were in good hands." },
  { name: "Michael Thompson", role: "Entrepreneur", image: "/testimonials/michael.jpg", quote: "Their business consulting services helped me get a clearer direction for my company. I received practical advice and strategies that made managing my business easier." },
  { name: "Jessica Williams", role: "Independent Consultant", image: "/testimonials/jessica.jpg", quote: "I appreciated the professionalism, attention to detail, and personalized support. They made filing my taxes much easier than I expected." },
];

export default function Testimonials() {
  const { t } = useLanguage();
  return (
    <section id="testimonials" className="relative overflow-hidden border-t-2 border-[#145DFF] bg-[#F5F7FB] px-4 py-16 sm:px-8 sm:py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-10 size-80 rounded-full bg-[#145DFF]/[0.07] blur-3xl" />
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:text-3xl lg:text-5xl">{t("Client Testimonials")}</h2>
          {!testimonials.length && <p className="mt-4 text-sm leading-6 text-slate-600">{t("Share your experience")}</p>}
        </div>
        {!!testimonials.length && (
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <article key={testimonial.name} className="group relative isolate px-6 pb-8 pt-12 sm:px-9">
                <div aria-hidden="true" className={`absolute inset-x-7 inset-y-9 -z-10 rounded-[1.6rem] transition-transform duration-300 ${index === 1 ? "-rotate-[9deg] bg-[#87CEEB]" : index === 2 ? "rotate-[9deg] bg-[#267EAD]" : "-rotate-[9deg] bg-[#145DFF]"}`} />
                <div className="relative flex h-full min-h-72 flex-col items-center rounded-[1.6rem] border border-white bg-white px-6 pb-7 pt-16 text-center text-[#101B35] shadow-[0_20px_45px_rgba(16,27,53,0.18)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1">
                  {testimonial.image && <span className="absolute -top-10 grid size-24 place-items-center overflow-hidden rounded-full border-4 border-[#F5F7FB] bg-white shadow-md"><Image src={testimonial.image} alt={testimonial.name} width={96} height={96} className="h-full w-full object-cover" /></span>}
                  <p className="text-lg font-bold tracking-tight">{testimonial.name}</p>
                  {testimonial.role && <p className="mt-1 text-xs font-semibold text-[#145DFF]">{t(testimonial.role)}</p>}
                  <Quote size={18} className="mt-4 text-[#145DFF]" aria-hidden="true" />
                  <p className="mt-2 text-sm leading-6 text-slate-600">{testimonial.quote ? `“${testimonial.quote}”` : t("Client feedback coming soon.")}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-center">
          <a href="#contact" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#101B35] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#145DFF]">
            {t("Contact Jovany")} <ArrowRight size={14} aria-hidden="true" />
          </a>
          <a href="https://g.page/r/CYYbpDF4SXvqECE/review" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#145DFF]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#101B35] shadow-sm transition hover:-translate-y-0.5 hover:border-[#145DFF]/50 hover:shadow-md">
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-[#F1F5FB] text-sm font-extrabold text-[#4285F4]">G</span>
            {t("Review us on Google")} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
