"use client";

import { ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";

// Publish a quote only after the client has provided and authorized it.
const testimonials: { name: string; quote?: string; role?: string; image?: string }[] = [
  { name: "Sarah M. Johnson", role: "Small Business Owner", image: "/testimonials/sarah.jpg", quote: "The entire tax preparation process was smooth and stress-free. Everything was explained clearly, and I felt confident knowing my finances were in good hands." },
  { name: "Michael Thompson", role: "Entrepreneur", image: "/testimonials/michael.jpg", quote: "Their business consulting services helped me get a clearer direction for my company. I received practical advice and strategies that made managing my business easier." },
  { name: "Jessica Williams", role: "Independent Consultant", image: "/testimonials/jessica.jpg", quote: "I appreciated the professionalism, attention to detail, and personalized support. They made filing my taxes much easier than I expected." },
  { name: "David Anderson", role: "Business Owner", image: "/testimonials/david.jpg", quote: "From financial guidance to business planning, the experience was excellent. I finally have a better understanding of my business finances and the next steps to take." },
  { name: "SmartDesign LLC" },
];

export default function Testimonials() {
  const { t } = useLanguage();
  return (
    <section id="testimonials" className="relative overflow-hidden border-t-2 border-[#145DFF] bg-[#F5F7FB] px-4 py-16 sm:px-8 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-[1120px]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:text-3xl lg:text-5xl">{t("Client Testimonials")}</h2>
          {!testimonials.length && <p className="mt-4 text-sm leading-6 text-slate-600">{t("Share your experience")}</p>}
        </div>
        {!!testimonials.length && (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article key={testimonial.name} className="rounded-[1.6rem] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_rgba(16,27,53,0.08)]">
                {testimonial.image && <Image src={testimonial.image} alt={testimonial.name} width={72} height={88} className="mb-4 h-20 w-16 rounded-xl object-cover" />}
                <Quote size={20} className="text-[#145DFF]" aria-hidden="true" />
                <p className="mt-4 text-sm leading-6 text-slate-600">{testimonial.quote ? `“${testimonial.quote}”` : t("Client feedback coming soon.")}</p>
                <p className="mt-5 border-t border-slate-100 pt-4 font-bold text-[#101B35]">{testimonial.name}</p>
                {testimonial.role && <p className="mt-1 text-xs font-semibold text-[#145DFF]">{t(testimonial.role)}</p>}
              </article>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <a href="#contact" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#101B35] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#145DFF]">
            {t("Contact Jovany")} <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
