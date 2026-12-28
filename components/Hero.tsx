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
  const { t, language } = useLanguage();
  const immigrationLead = { en: "Fill out your", ht: "Ranpli", fr: "Remplissez vos", es: "Completa tus" }[language];
  const immigrationEnd = { en: "immigration forms.", ht: "fòm imigrasyon ou yo.", fr: "formulaires d’immigration.", es: "formularios de inmigración." }[language];
  return (
    <section id="home" className="relative -mt-24 overflow-hidden bg-white pt-44 pb-24 sm:pt-36 sm:pb-14 lg:pt-28 lg:pb-0">
      
      {/* BACKGROUND IMAJ */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('/Back image.jpg')" }}
      />
      
      {/* GRADYAN BLE */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#145DFF]/75 via-[#145DFF]/30 to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-[1460px] px-4 sm:px-6 lg:px-10">
        
        <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[1fr_0.95fr_1fr] lg:items-center lg:gap-5">
          
          {/* KOLÒN GOCH: Tit ak Enfòmasyon */}
          <div className="order-1 z-20 min-w-0 text-center lg:-translate-x-4 lg:-translate-y-24 lg:text-left">
            <motion.h1
              {...fade(0.05)}
              className="mx-auto max-w-full font-heading text-[1.9rem] font-extrabold leading-[1.2] tracking-[-0.045em] text-[#101B35] sm:text-[2.4rem] lg:text-[clamp(1.65rem,2.7vw,2.8rem)]"
            >
              <span className="block">{t("Prepare your taxes.")}</span>
              <span className="block"><span className="inline-block max-w-full rounded-lg bg-gradient-to-r from-[#145DFF] to-[#3278FF] px-2.5 py-1 text-[0.85em] uppercase text-white shadow-[0_4px_12px_rgba(16,27,53,0.28)]">{t("Build your business.")}</span></span>
              <span className="block"><span className="text-[1.35em]">{immigrationLead}</span></span>
              <span className="block">{immigrationEnd}</span>
            </motion.h1>
            <div className="mx-auto my-3 h-px w-14 bg-white lg:hidden" />
            <motion.div {...fade(0.15)} className="mt-3 text-center text-[#101B35] lg:mt-4 lg:text-left">
              <div className="mb-4 hidden h-0.5 w-20 bg-white lg:block" />
              <p className="font-heading text-2xl font-bold sm:text-3xl">{hero.name}</p>
              <p className="mt-1 text-[13px] font-semibold sm:text-[15px]">{t("Tax Preparer, Business Consultant,")}</p>
              <p className="text-[12px] sm:text-[15px] [&_a]:text-[#101B35]"><span>{t("Immigration Forms Preparer")}</span><span className="ml-1 lg:ml-0 lg:block"><LimbizText text={t("& Founder of LIMBIZ™")} /></span></p>
            </motion.div>
          </div>

          {/* KOLÒN SANT: FOTO A */}
          <div className="relative order-2 flex items-start justify-center lg:mt-[4.5rem] lg:translate-x-14">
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
              className="portrait-mask relative z-10 h-auto w-[142%] max-w-[30rem] object-contain sm:w-[108%] sm:max-w-[31rem] lg:w-[158%] lg:max-w-none lg:-translate-x-[5.25rem] lg:translate-y-3"
            />
          </div>

          {/* KOLÒN DWAT: Bouton yo */}
          <div className="-mt-8 order-3 z-20 mx-auto flex w-full max-w-xl flex-col justify-center text-center lg:mt-0 lg:translate-x-8 lg:-translate-y-24 lg:text-left">
            
            {/* Glass Form Tèks la */}
            <motion.div {...fade(0.1)} className="mb-3 sm:mb-6">
              <p className="mb-2 text-xl font-bold tracking-wide text-[#101B35] sm:text-2xl">
                {t("START YOUR FILING TODAY")}
              </p>
              <p className="mx-auto max-w-[24rem] text-[13px] font-medium leading-5 text-[#101B35]/80 text-balance sm:text-base sm:leading-relaxed lg:mx-0 lg:text-[15px]">
                {t("Get help with tax preparation, business development, and U.S. immigration forms.")}
              </p>
            </motion.div>

            {/* Bouton yo (Tou de an ble ak efè glas) */}
            <motion.div {...fade(0.2)} className="mx-auto flex w-full max-w-md flex-col items-center gap-2 sm:gap-4 lg:mx-0 lg:items-start">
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
                href="/appointment"
                className="group relative inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/65 bg-white/90 px-12 py-2 text-center text-sm font-extrabold text-[#101B35] shadow-[0_8px_20px_rgba(16,27,53,0.1)] backdrop-blur-md transition duration-300 hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] sm:min-h-14 sm:px-12 sm:py-2.5 sm:text-base lg:w-[90%]"
              >
                <span>{t("Book an Appointment")}</span>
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
