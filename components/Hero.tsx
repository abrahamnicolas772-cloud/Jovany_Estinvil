"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { hero, site } from "@/lib/content";
import { useLanguage } from "@/lib/i18n";
import LimbizText from "@/components/LimbizText";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  const { t } = useLanguage();
  return (
    <section id="home" className="relative -mt-24 overflow-hidden bg-white pt-32 pb-10 sm:pt-36 sm:pb-14 lg:pt-10 lg:pb-16">
      
      {/* BACKGROUND IMAJ */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('/Back image.jpg')" }}
      />
      
      {/* GRADYAN BLE */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#145DFF]/75 via-[#145DFF]/30 to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-[1460px] px-4 sm:px-6 lg:px-10">
        
        <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 md:grid-cols-2 lg:grid-cols-12 lg:gap-4">
          
          {/* KOLÒN GOCH: Tit ak Enfòmasyon */}
          <div className="order-1 z-20 min-w-0 text-center md:col-span-1 md:text-left lg:order-1 lg:col-span-5 lg:self-center lg:-translate-x-3 lg:-translate-y-8">
            <motion.div {...fade(0)} className="mb-4">
              <span className="text-white font-extrabold text-sm tracking-wider uppercase drop-shadow-sm">
                {t(hero.label)}
              </span>
            </motion.div>

            <motion.h1
              {...fade(0.05)}
              className="mx-auto max-w-full font-heading text-[2.45rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance text-white drop-shadow-md sm:mx-0 sm:text-5xl lg:text-[clamp(3.25rem,5vw,4.75rem)]"
            >
              <span className="block">{t("Prepare your")}</span>
              <strong
                className="my-1 block text-[1.08em] font-black text-[#101B35] sm:my-1.5 sm:text-[1.18em]"
                style={{ WebkitTextStroke: "1px currentColor" }}
              >
                {t("2026 TAX")}
              </strong>
              <span className="block">{t("return online")}</span>
            </motion.h1>

            <motion.div {...fade(0.15)} className="mt-6 flex justify-center border-t border-white/40 pt-3 text-center sm:mt-8 md:justify-start md:border-l-2 md:border-t-0 md:pl-4 md:pt-0 md:text-left">
              <div>
                <p className="font-heading text-xl font-bold text-[#101B35] sm:text-2xl">{t(hero.name)}</p>
                <p className="text-sm text-white/90 sm:text-base">{t(hero.role)}</p>
                <p className="text-sm text-white/80 sm:text-base"><LimbizText text={t(hero.founder)} /></p>
              </div>
            </motion.div>
          </div>

          {/* KOLÒN SANT: FOTO A */}
          <div className="relative order-2 flex items-start justify-center md:col-span-1 lg:order-2 lg:col-span-4 lg:mt-[9.25rem]">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none lg:-translate-x-20 lg:translate-y-5">
              <div className="aspect-square w-[125%] shrink-0 rounded-full bg-white/10 backdrop-blur-sm sm:w-[145%] lg:w-[125%]" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none lg:-translate-x-20 lg:translate-y-5">
              <div className="aspect-square w-[112%] shrink-0 rounded-full border border-white/20 sm:w-[130%] lg:w-[115%]" />
            </div>

            <motion.img
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              src={site.portrait}
              alt={site.name}
              className="portrait-mask relative z-10 h-auto w-[120%] max-w-[25rem] object-contain sm:w-full sm:max-w-[29rem] lg:w-[145%] lg:max-w-none lg:-translate-x-20 lg:translate-y-3"
            />
          </div>

          {/* KOLÒN DWAT: Bouton yo */}
          <div className="order-3 z-20 mx-auto flex w-full max-w-xl flex-col justify-center text-center md:col-span-2 lg:col-span-3 lg:mt-80 lg:text-left">
            
            {/* Glass Form Tèks la */}
            <motion.div {...fade(0.1)} className="mb-4 sm:mb-6">
              <p className="mb-2 text-xl font-bold tracking-wide text-[#101B35] sm:text-2xl">
                {t("START YOUR FILING TODAY")}
              </p>
              <p className="mx-auto max-w-[24rem] text-[13px] font-medium leading-5 text-[#101B35]/80 text-balance sm:text-base sm:leading-relaxed lg:mx-0 lg:text-[15px]">
                <span className="block">{t("Secure, fast, and professional tax")}</span>
                <span className="block">{t("preparation for individuals and businesses.")}</span>
              </p>
            </motion.div>

            {/* Bouton yo (Tou de an ble ak efè glas) */}
            <motion.div {...fade(0.2)} className="mx-auto flex w-full max-w-md flex-col items-center gap-3 sm:gap-4 lg:mx-0 lg:items-start">
              <a
                href="/services-pricing"
                className="group relative inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-[#101B35] px-12 py-2 text-center text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(16,27,53,0.2)] transition duration-300 hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] sm:min-h-14 sm:px-12 sm:py-2.5 sm:text-base lg:w-[90%]"
              >
                <span>{t(hero.ctaPrimary)}</span>
                <span className="absolute right-1.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#FFD166] text-[#101B35] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={17} aria-hidden="true" />
                </span>
              </a>
              <a
                href="/book"
                className="group relative inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/65 bg-white/90 px-12 py-2 text-center text-sm font-extrabold text-[#101B35] shadow-[0_8px_20px_rgba(16,27,53,0.1)] backdrop-blur-md transition duration-300 hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] sm:min-h-14 sm:px-12 sm:py-2.5 sm:text-base lg:w-[90%]"
              >
                <span>{t(hero.ctaSecondary)}</span>
                <span className="absolute right-1.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#EEF4FF] text-[#145DFF] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={17} aria-hidden="true" />
                </span>
              </a>
              <a
                href="/business-development"
                className="group relative inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-white/25 bg-gradient-to-r from-[#145DFF] to-[#2458db] px-12 py-2 text-center text-sm font-bold text-white shadow-sm transition duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD166] sm:min-h-12 sm:px-12 sm:text-base lg:w-[90%]"
              >
                <span>{t("Explore")}</span>
                <span className="absolute right-1.5 grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </a>
            </motion.div>
          </div>

        </div>
      </div>

      <nav aria-label={t("Quick section navigation")} className="absolute right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-2.5 md:hidden">
        <a href="#home" aria-label={t("Home")} aria-current="location" className="size-2.5 rounded-full bg-[#101B35] shadow-sm" />
        <a href="#services" aria-label={t("Services & Pricing")} className="size-1.5 rounded-full bg-white/90 ring-1 ring-[#101B35]/35 transition hover:scale-125" />
        <a href="#testimonials" aria-label={t("Client Testimonials")} className="size-1.5 rounded-full bg-white/90 ring-1 ring-[#101B35]/35 transition hover:scale-125" />
      </nav>
    </section>
  );
}
