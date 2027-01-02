"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  PhoneCall,
} from "lucide-react";
import { nav, site } from "@/lib/content";
import { useLanguage } from "@/lib/i18n";

const socials = [
  { label: "X", href: site.socials.x, brand: "x" },
  { label: "Facebook", href: site.socials.facebook, brand: "facebook" },
  { label: "Instagram", href: site.socials.instagram, brand: "instagram" },
  { label: "TikTok", href: site.socials.tiktok, brand: "tiktok" },
];

function SocialBrandMark({ brand }: { brand: string }) {
  if (brand === "x") {
    return <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.3L5.6 22H2.4l7.3-8.4L2 2h6.4l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.5 3.9H5.7L17.8 20Z" /></svg>;
  }
  if (brand === "linkedin") {
    return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0Z" /></svg>;
  }
  if (brand === "facebook") {
    return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="currentColor" d="M13.4 21v-8.2h2.76l.41-3.2H13.4V7.56c0-.93.26-1.57 1.6-1.57h1.7V3.13c-.3-.04-1.34-.13-2.55-.13-2.53 0-4.27 1.54-4.27 4.38V9.6H7v3.2h2.88V21h3.52Z" /></svg>;
  }
  if (brand === "instagram") {
    return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor"/></svg>;
  }
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="currentColor" d="M19.6 7.1a6.9 6.9 0 0 1-4.2-1.4v8.1a6.4 6.4 0 1 1-5.5-6.3v3.5a2.9 2.9 0 1 0 2 2.8V1.5h3.5c.2 2.2 1.5 3.8 4.2 4.2v1.4Z" /></svg>;
}

const policies = [
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms of Service", href: "/policies/terms-of-service" },
  { label: "Complaints", href: "/policies/complaints" },
  { label: "Cancellation & Refund Policy", href: "/policies/cancellation-refund" },
  { label: "Policies", href: "/policies" },
];

export default function ContactFooter() {
  const { t, language } = useLanguage();
  const phoneLink = `tel:+${site.whatsapp}`;
  const whatsappLink = `https://wa.me/${site.whatsapp}`;
  const [contactNotice, setContactNotice] = useState("");
  const [sendingContact, setSendingContact] = useState(false);
  const [requestedService, setRequestedService] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const service = new URLSearchParams(window.location.search).get("service");
      if (service && ["I-130", "I-485", "N-400"].includes(service)) setRequestedService(service);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    setSendingContact(true);
    setContactNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), whatsapp: data.get("whatsapp"), message: data.get("message"), website: data.get("website") }),
      });
      if (!response.ok) throw new Error("send_failed");
      formElement.reset();
      setContactNotice("Message sent. We’ll be in touch soon.");
    } catch {
      setContactNotice("We couldn’t send your message. Email us directly.");
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <>
      <section id="contact" className="relative isolate scroll-mt-28 overflow-hidden bg-[radial-gradient(ellipse_at_20%_15%,rgba(255,209,102,0.28),transparent_35%),linear-gradient(145deg,#f6f7fb,#e8ebf1)] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-[2px] bg-[#101B35]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[-1] bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/Back image.jpg')" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-[-5rem] -z-0 size-[26rem] rounded-full bg-[#145DFF]/10 blur-3xl" />
        <div className="relative mx-auto max-w-[1120px] overflow-hidden rounded-[2rem] bg-[#101B35] p-4 shadow-[0_35px_90px_rgba(16,27,53,0.28)] sm:p-6 lg:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-[#145DFF]/25 blur-3xl" />
          <div className="relative grid justify-items-center gap-6 rounded-[1.5rem] p-3 text-center sm:p-5 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-10 lg:p-8">
            <div className="flex flex-col items-center py-5 text-white sm:py-8 lg:py-10">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFD166]">{t("Contact")}</span>
              <h2 className="mt-5 max-w-lg font-heading text-5xl font-medium leading-[0.98] tracking-[-0.055em] text-white sm:text-6xl lg:text-[4.5rem]">
                {t("Ready?")}<br />{t("Let’s talk.")}
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-blue-100/70">{t("Have a question about tax preparation or business services? Send a message and we’ll be in touch.")}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a href={`mailto:${site.email}`} aria-label={t("Email Jovany")} className="grid size-11 place-items-center rounded-full bg-white text-[#101B35] transition hover:bg-[#FFD166]">
                  <Mail size={18} aria-hidden="true" />
                </a>
                <a href={whatsappLink} target="_blank" rel="noreferrer" aria-label={t("Message on WhatsApp")} className="grid size-11 place-items-center rounded-full bg-white text-[#101B35] transition hover:bg-[#FFD166]">
                  <MessageCircle size={18} aria-hidden="true" />
                </a>
                <a href={phoneLink} aria-label={t("Call Jovany")} className="grid size-11 place-items-center rounded-full bg-white text-[#101B35] transition hover:bg-[#FFD166]">
                  <PhoneCall size={18} aria-hidden="true" />
                </a>
                <a href={phoneLink} className="ml-1 break-all text-xs font-semibold text-blue-100/80 transition hover:text-white">{site.phone}</a>
              </div>
              <p className="mt-2 break-words pl-1 text-xs text-blue-100/55">{t("or email")} <a className="break-all text-[#FFD166] underline underline-offset-2" href={`mailto:${site.email}`}>{site.email}</a></p>
            </div>

            <div className="w-full max-w-xl rounded-[1.35rem] bg-white p-5 text-center text-[#101B35] shadow-[0_20px_55px_rgba(0,0,0,0.18)] sm:p-8">
              <h3 className="mx-auto max-w-md text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">{t("Leave your contact details and we’ll reach out.")}</h3>
              <form onSubmit={submitContact} className="mt-5 space-y-1">
                <label aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" /></label>
                <label className="sr-only" htmlFor="contact-name">{t("Your name")}</label>
                <input id="contact-name" name="name" autoComplete="name" required placeholder={t("Your Name*")} className="h-12 w-full border-b border-slate-200 bg-transparent text-left text-sm outline-none placeholder:text-slate-500 focus:border-[#145DFF]" />
                <label className="sr-only" htmlFor="contact-email">{t("Email")}</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder={t("Email*")} className="h-12 w-full border-b border-slate-200 bg-transparent text-left text-sm outline-none placeholder:text-slate-500 focus:border-[#145DFF]" />
                <label className="sr-only" htmlFor="contact-whatsapp">{t("WhatsApp number")}</label>
                <input id="contact-whatsapp" name="whatsapp" type="tel" autoComplete="tel" placeholder={t("WhatsApp Number (optional)")} className="h-12 w-full border-b border-slate-200 bg-transparent text-left text-sm outline-none placeholder:text-slate-500 focus:border-[#145DFF]" />
                <label className="sr-only" htmlFor="contact-message">{t("How can we help?")}</label>
                <textarea key={requestedService} id="contact-message" name="message" required rows={2} defaultValue={requestedService} placeholder={t("How can we help?*")} className="min-h-16 w-full resize-y border-b border-slate-200 bg-transparent py-3 text-left text-sm outline-none placeholder:text-slate-500 focus:border-[#145DFF]" />
                <button disabled={sendingContact} type="submit" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2 disabled:opacity-60">
                  {sendingContact ? t("Sending securely…") : t("Send a Message")} <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                {contactNotice && <p role="status" className="pt-2 text-center text-xs text-slate-600">{t(contactNotice)}{contactNotice.includes("Email us directly") && <> <a className="font-bold underline" href={`mailto:${site.email}`}>{site.email}</a></>}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative isolate w-full overflow-hidden bg-[#0B1730] p-3 text-white sm:p-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#59A6FF] to-transparent" />
        <div className="relative mx-auto w-full max-w-[1240px] px-5 py-7 sm:px-8 sm:py-9 lg:px-12">
          <p lang="en" className="mb-8 w-full border-b border-white/10 px-4 pb-5 text-center text-xs font-medium leading-6 tracking-wide text-blue-50/85 sm:px-8">
            I AM NOT AN ATTORNEY LICENSED TO PRACTICE LAW AND MAY NOT GIVE LEGAL ADVICE OR ACCEPT FEES FOR LEGAL ADVICE.
            <span className="block text-[clamp(0.85rem,1.45vw,1.4rem)] font-semibold">I AM NOT ACCREDITED TO REPRESENT YOU IN IMMIGRATION MATTERS</span>
            {language === "ht" && <span lang="ht" className="mt-2 block">MWEN PA YON AVOKA KI GEN LISANS POU PRATIKE LALWA, EPI MWEN PA GEN DWA BAY KONSÈY LEGAL NI RESEVWA LAJAN POU KONSÈY LEGAL. MWEN PA AKREDITE POU REPREZANTE OU NAN ZAFÈ IMIGRASYON.</span>}
            {language === "fr" && <span lang="fr" className="mt-2 block">JE NE SUIS PAS AVOCAT TITULAIRE D’UNE LICENCE POUR EXERCER LE DROIT ET JE NE PEUX NI DONNER DE CONSEILS JURIDIQUES NI EN PERCEVOIR DES HONORAIRES. JE NE SUIS PAS ACCRÉDITÉ POUR VOUS REPRÉSENTER EN MATIÈRE D’IMMIGRATION.</span>}
            {language === "es" && <span lang="es" className="mt-2 block">NO SOY ABOGADO CON LICENCIA PARA EJERCER LA ABOGACÍA Y NO PUEDO BRINDAR ASESORAMIENTO LEGAL NI COBRAR HONORARIOS POR ÉL. NO ESTOY ACREDITADO PARA REPRESENTARLE EN ASUNTOS DE INMIGRACIÓN.</span>}
          </p>
          <div className="grid gap-8 border-b border-white/10 pb-8 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_1fr_1.15fr] lg:gap-10">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 rounded-xl border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-2xl font-black tracking-tight text-white shadow-[0_0_20px_rgba(20,93,255,0.16)]">
                JGE<span className="text-[#FFD166]">.</span>
              </Link>
              <p className="mt-4 text-sm font-bold text-white">{site.name}</p>
              <p className="mt-1 text-xs leading-5 text-blue-100/75">{t("Tax Preparer, Business Consultant,")}</p>
              <p className="text-xs leading-5 text-blue-100/75">{t("Immigration Forms Preparer")}</p>
              <p className="text-xs leading-5 text-blue-100/75">{t("& Founder of")} <a href="https://limbiz-test.vercel.app/" target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline underline-offset-2 hover:text-[#FFD166]">LIMBIZ™</a></p>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-100/60">{t("Quick Links")}</h3>
              <ul className="mt-4 space-y-2.5">
                {nav.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t(item.label)}</a>
                    {item.label === "Business Development" && <Link href="/immigration-services" className="mt-2 block text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t("Immigration Services")}</Link>}
                  </li>
                ))}
                <li><Link href="/appointment" className="text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t("Book an Appointment")}</Link></li>
                <li><Link href="/shop" className="text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t("Shop")}</Link></li>
                <li><Link href="/login" className="text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t("Client login")}</Link></li>
                <li><a href="/book" className="text-sm text-blue-50/80 transition hover:text-[#FFD166]">{t("Book a Tax Appointment")}</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-100/60">{t("Contact")}</h3>
              <div className="mt-4 space-y-3 text-sm">
                <p><span className="block text-[10px] font-bold uppercase tracking-wider text-blue-100/45">{t("Phone & WhatsApp")}</span><a href={phoneLink} className="mt-1 inline-block text-blue-50/85 hover:text-[#FFD166]">{site.phone}</a></p>
                <p className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-blue-100/45">{t("Email")}</span><a href={`mailto:${site.email}`} className="mt-1 inline-block break-all text-blue-50/85 hover:text-[#FFD166]">{site.email}</a></p>
                <p className="text-xs text-blue-100/60">{t("Virtual appointments are held online.")}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-100/60">{t("Policies")}</h3>
              <ul className="mt-4 space-y-2 text-xs text-blue-50/65">
                {policies.map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} className="transition hover:text-[#FFD166]">
                      {t(label)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
            <a href="https://g.page/r/CYYbpDF4SXvqECE/review" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:border-[#FFD166]/60 hover:bg-white/15 hover:text-[#FFD166]">
              <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-white text-[13px] font-extrabold text-[#4285F4]">G</span>
              {t("Review us on Google")}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <div className="flex items-center gap-2.5" aria-label={t("Social profiles")}>
              <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white/90 transition hover:text-[#FFD166]">
                <SocialBrandMark brand="linkedin" />
              </a>
              {socials.map(({ label, href, brand }) => {
                const isConfigured = !href.includes("[PLACEHOLDER]");
                const className = "grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white/90 transition hover:border-[#FFD166]/50 hover:bg-white/10 hover:text-[#FFD166]";

                return isConfigured ? (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className={className}>
                    <SocialBrandMark brand={brand} />
                  </a>
                ) : (
                  <span key={label} role="img" aria-label={`${label} ${t("profile link not set")}`} title={`${label} ${t("profile link not set")}`} className={`${className} cursor-not-allowed`}>
                    <SocialBrandMark brand={brand} />
                  </span>
                );
              })}
            </div>
            <div className="space-y-1 text-center text-[11px] text-blue-100/55 sm:text-right">
              <p>© 2026 Jovany G. Estinvil. {t("All rights reserved.")}</p>
              <p>
                {t("Developed by")} {" "}
                <a href="https://nicolabs.space" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-100/75 underline decoration-white/20 underline-offset-2 transition hover:text-[#FFD166] hover:decoration-[#FFD166]">
                  Nicolabs
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
