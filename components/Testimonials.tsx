"use client";

import { ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";

const sampleTestimonials = [
  {
    quote: "Jovany explained each step in a way that was easy to follow. I knew what documents to gather and what would happen next.",
    name: "Nadia Sample",
    image: "/testimonials/demo-client-a.svg",
  },
  {
    quote: "Getting my freelance income organized felt much more manageable with clear guidance along the way.",
    name: "Chris Example",
    image: "/testimonials/demo-client-b.svg",
  },
  {
    quote: "Communication was clear, and I appreciated having a place to ask questions about my return.",
    name: "Sam Demo",
    image: "/testimonials/demo-client-c.svg",
  },
];

export default function Testimonials() {
  const { t } = useLanguage();
  return (
    <section id="testimonials" className="relative overflow-hidden border-t-2 border-[#145DFF] bg-[#F5F7FB] px-4 py-16 sm:px-8 sm:py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-10 size-80 rounded-full bg-[#145DFF]/[0.07] blur-3xl" />
      <div className="relative mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#145DFF]">{t("Client stories")}</span>
          <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:text-3xl lg:text-5xl">
            {t("Client Testimonials")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            {t("Hear how clients describe their experience working with Jovany.")}
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-2 lg:grid-cols-3">
          {sampleTestimonials.map((testimonial, index) => (
            <article key={testimonial.name} className="group relative px-2 pb-2 pt-3 sm:px-3 sm:pb-3">
              <div aria-hidden="true" className={`absolute inset-3 rounded-[1.6rem] ${index === 1 ? "rotate-2 bg-[#145DFF]" : index === 2 ? "-rotate-2 bg-[#87CEEB]" : "rotate-2 bg-[#145DFF]"}`} />
              <div className="relative flex h-full min-h-64 flex-col rounded-[1.6rem] border border-white bg-white px-6 pb-6 pt-11 text-center shadow-[0_18px_45px_rgba(16,27,53,0.12)] transition duration-300 group-hover:-translate-y-1 sm:px-7">
                <span className="absolute -top-8 left-1/2 grid size-[4.5rem] -translate-x-1/2 place-items-center overflow-hidden rounded-full border-4 border-[#F5F7FB] bg-white shadow-md">
                  <Image src={testimonial.image} alt={`${t("Fictional demo portrait for")} ${t(testimonial.name)}`} width={72} height={72} unoptimized className="block h-full w-full object-cover" />
                </span>
                <span className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#FFF7E2] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#805500]">
                  <Quote size={11} aria-hidden="true" /> {t("Demo text")}
                </span>
                <p className="mt-4 flex-1 text-sm leading-6 text-slate-600">“{t(testimonial.quote)}”</p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-extrabold text-[#101B35]">{t(testimonial.name)}</p>
                  <p className="mt-1 text-[10px] font-semibold text-slate-400">{t("Fictional demo client")}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 text-center">
          <a href="#contact" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2">
            {t("Contact Jovany")} <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
