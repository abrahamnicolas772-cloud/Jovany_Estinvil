"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Globe2,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useLanguage, type Language } from "@/lib/i18n";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Services & Pricing", href: "/services-pricing" },
  { label: "Business Development", href: "/business-development" },
  { label: "Contact", href: "/contact" },
];

const languages: { code: Language; label: string }[] = [
  { code: "ht", label: "Kreyòl ayisyen" },
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
];

const searchItems = [
  { label: "Home", href: "/#home", keywords: "main page 2026 tax return prepare online" },
  { label: "Services & Pricing", href: "/services-pricing", keywords: "tax services price pricing cost personal return freelance self employed" },
  { label: "Personal Tax Return", href: "/services-pricing#personal-tax-return", keywords: "individual personal tax filing family w2" },
  { label: "Self-Employed & Freelance", href: "/services-pricing#self-employed-freelance", keywords: "1099 freelancer independent contractor business expenses" },
  { label: "Business Tax Return", href: "/services-pricing#business-tax-return", keywords: "company corporation llc business taxes quote" },
  { label: "Business Development", href: "/business-development", keywords: "LIMBIZ consulting formation credit funding structure" },
  { label: "Client Testimonials", href: "/#testimonials", keywords: "reviews feedback client stories" },
  { label: "Contact", href: "/contact", keywords: "email phone whatsapp help support" },
  { label: "Book an Appointment", href: "/book", keywords: "book schedule appointment randevou" },
];

type OpenPanel = "search" | "language" | null;

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const [active, setActive] = useState("Home");
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (openPanel === "search") searchInputRef.current?.focus();
  }, [openPanel]);

  useEffect(() => {
    if (!openPanel && !mobileOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpenPanel(null);
        setMobileOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [openPanel, mobileOpen]);

  const currentLanguage = languages.find((item) => item.code === language) ?? languages[2];
  const searchTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = searchItems.filter((item) =>
    searchTerms.every((term) => `${t(item.label)} ${item.label} ${item.keywords}`.toLowerCase().includes(term)),
  );

  const togglePanel = (panel: Exclude<OpenPanel, null>) => {
    setOpenPanel((current) => (current === panel ? null : panel));
    setMobileOpen(false);
  };

  const chooseLanguage = (code: Language) => {
    setLanguage(code);
    setOpenPanel(null);
  };

  const selectNavItem = (label: string) => {
    setActive(label);
    setOpenPanel(null);
    setMobileOpen(false);
  };

  const navLinks = (mobile = false) =>
    navigation.map((item) => (
      <a
        key={item.label}
        href={item.href}
        onClick={() => selectNavItem(item.label)}
        className={
          mobile
            ? `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                active === item.label
                  ? "bg-[#101B35] text-white"
                  : "text-[#101B35] hover:bg-slate-100"
              }`
            : `rounded-full px-3 py-2 text-[13px] font-semibold transition ${
                active === item.label
                  ? "bg-[#101B35] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#101B35]"
              }`
        }
      >
        {t(item.label)}
        {mobile && <ArrowRight size={15} aria-hidden="true" />}
      </a>
    ));

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-4 z-50 hidden px-3 sm:px-5 md:block"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenPanel(null);
          setMobileOpen(false);
        }
      }}
    >
      <div className="relative mx-auto w-fit max-w-full xl:w-full xl:max-w-[1240px]">
        <div className="flex w-fit max-w-full items-center justify-center gap-1 rounded-full border border-white/90 bg-white/95 px-2.5 py-2 shadow-[0_12px_34px_rgba(16,27,53,0.12)] backdrop-blur-2xl sm:gap-1.5 sm:px-3 xl:w-full xl:justify-between xl:px-5">
          <a
            href="/"
            onClick={() => selectNavItem("Home")}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            aria-label={t("JGE home")}
          >
            <span className="px-2 text-lg font-black tracking-tight text-[#101B35] transition group-hover:text-[#145DFF]">
              JGE
            </span>
          </a>

          <span className="hidden px-2 text-slate-300 xl:block" aria-hidden="true">/</span>

          <nav aria-label={t("Main navigation")} className="hidden items-center gap-1 xl:flex">
            {navLinks()}
          </nav>

          <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
            <button
              type="button"
              onClick={() => togglePanel("search")}
              aria-expanded={openPanel === "search"}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#101B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            >
              <Search size={16} aria-hidden="true" />
              {t("Search")}
            </button>
            <button
              type="button"
              onClick={() => togglePanel("language")}
              aria-label={`${t("Choose a language")}, ${t("Current language")} ${currentLanguage.label}`}
              aria-expanded={openPanel === "language"}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-semibold uppercase text-slate-600 transition hover:bg-slate-100 hover:text-[#101B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            >
              <Globe2 size={16} aria-hidden="true" />
              {language}
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            <a
              href="/book"
                className="group ml-1 inline-flex items-center gap-2 rounded-full bg-[#101B35] py-1.5 pl-4 pr-1.5 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2"
            >
              {t("Book an Appointment")}
              <span className="grid size-8 place-items-center rounded-full bg-[#FFD166] text-[#101B35] transition-transform group-hover:translate-x-0.5">
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </a>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? t("Close menu") : t("Open menu")}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((open) => !open);
              setOpenPanel(null);
            }}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-[#101B35] transition hover:border-[#145DFF]/30 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] xl:hidden"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {openPanel && (
          <div className="absolute left-1/2 top-[calc(100%+0.75rem)] z-50 w-[min(23rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_24px_70px_rgba(16,27,53,0.2)]">
            {openPanel === "search" && (
              <div>
                <label htmlFor="navbar-search" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  {t("Search JGE")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-[#145DFF] focus-within:ring-2 focus-within:ring-[#145DFF]/15">
                  <Search size={16} className="text-slate-400" aria-hidden="true" />
                  <input
                    id="navbar-search"
                    ref={searchInputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setOpenPanel(null);
                      if (event.key === "Enter" && results[0]) {
                        event.preventDefault();
                        window.location.href = results[0].href;
                        selectNavItem(results[0].label);
                      }
                    }}
                    placeholder={t("Search services or pages")}
                    className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#101B35] outline-none placeholder:text-slate-400"
                  />
                  <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">ESC</kbd>
                </div>
                <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
                  {!searchTerms.length ? (
                    <p className="px-3 py-3 text-sm text-slate-500">{t("Type a service, page, or topic to search.")}</p>
                  ) : results.length ? results.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => selectNavItem(item.label)}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#145DFF]"
                    >
                      {t(item.label)}
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  )) : (
                    <p className="px-3 py-3 text-sm text-slate-500">
                      {t("No results found.")} <a className="font-semibold text-[#145DFF]" href="/contact">{t("Contact us")}</a>
                    </p>
                  )}
                </div>
              </div>
            )}

            {openPanel === "language" && (
              <div>
                <p className="mb-2 px-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{t("Choose a language")}</p>
                <div className="space-y-1">
                  {languages.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => chooseLanguage(item.code)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${language === item.code ? "bg-blue-50 font-bold text-[#145DFF]" : "text-slate-700 hover:bg-slate-50"}`}
                    >
                      {item.label}
                      <span className="text-xs font-bold uppercase text-slate-400">{item.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {mobileOpen && (
          <div className="absolute left-1/2 top-[calc(100%+0.75rem)] z-40 max-h-[calc(100dvh-6rem)] w-[min(23rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_24px_70px_rgba(16,27,53,0.2)] xl:hidden">
            <nav aria-label={t("Mobile navigation")} className="space-y-1">
              {navLinks(true)}
            </nav>
            <div className="my-3 h-px bg-slate-100" />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => togglePanel("search")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-[#101B35]"
              >
                <Search size={16} aria-hidden="true" /> {t("Search")}
              </button>
              <button
                type="button"
                onClick={() => togglePanel("language")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-[#101B35]"
              >
                <Globe2 size={16} aria-hidden="true" /> {language.toUpperCase()}
              </button>
            </div>
            <a
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="group mt-2 flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-full bg-[#101B35] px-3 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#145DFF] sm:px-4 sm:text-sm"
            >
              {t("Book a Tax Appointment")}
              <span className="grid size-7 place-items-center rounded-full bg-[#FFD166] text-[#101B35] transition-transform group-hover:translate-x-0.5">
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
