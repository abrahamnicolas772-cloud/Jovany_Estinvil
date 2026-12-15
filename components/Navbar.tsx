"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Globe2,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useLanguage, type Language } from "@/lib/i18n";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Tax Preparation", href: "/tax-preparation" },
  { label: "Business Development", href: "/business-development" },
  { label: "Immigration Services", href: "/immigration-services" },
  { label: "About", href: "/#about" },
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
  { label: "Tax Preparation", href: "/tax-preparation", keywords: "services pricing tax cost personal return freelance self employed" },
  { label: "Personal Tax Return", href: "/tax-preparation#personal-tax-return", keywords: "individual personal tax filing family w2" },
  { label: "Self-Employed & Freelance", href: "/tax-preparation#self-employed-freelance", keywords: "1099 freelancer independent contractor business expenses" },
  { label: "Business Tax Return", href: "/tax-preparation#business-tax-return", keywords: "company corporation llc business taxes quote" },
  { label: "Business Development", href: "/business-development", keywords: "LIMBIZ consulting formation credit funding structure" },
  { label: "About", href: "/#about", keywords: "Jovany founder LIMBIZ" },
  { label: "Policies", href: "/policies", keywords: "terms privacy cancellation conditions" },
  { label: "Immigration Services", href: "/immigration-services", keywords: "I-130 I-485 N-400 preview" },
  { label: "Client Testimonials", href: "/#testimonials", keywords: "reviews feedback client stories" },
  { label: "Contact", href: "/contact", keywords: "email phone whatsapp help support" },
  { label: "Book an Appointment", href: "/book", keywords: "book schedule appointment randevou" },
];

type OpenPanel = "search" | "language" | null;
const subscribeToNothing = () => () => {};
const getServerMountedSnapshot = () => false;
const getClientMountedSnapshot = () => true;

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const pathnameReady = useSyncExternalStore(
    subscribeToNothing,
    getClientMountedSnapshot,
    getServerMountedSnapshot,
  );
  const active = pathnameReady
    ? navigation.find((item) => item.href === pathname)?.label ?? (pathname === "/" ? "Home" : "")
    : "";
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

  const selectNavItem = () => {
    setOpenPanel(null);
    setMobileOpen(false);
  };

  const navLinks = (mobile = false) =>
    navigation.map((item) => (
      <a
        key={item.label}
        href={item.href}
        onClick={selectNavItem}
        className={
          mobile
            ? `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                active === item.label
                  ? "bg-[#101B35] text-white"
                  : "text-[#101B35] hover:bg-slate-100"
              }`
          : `rounded-full px-1.5 py-2.5 text-[12px] font-semibold transition duration-200 ${
                active === item.label
                  ? "bg-[#101B35] text-white shadow-[0_4px_12px_rgba(16,27,53,0.16)]"
                  : "text-slate-600 hover:bg-[#F1F5FB] hover:text-[#101B35]"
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
      className="fixed inset-x-0 top-3 z-50 block px-3 sm:px-5 md:top-5"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenPanel(null);
          setMobileOpen(false);
        }
      }}
    >
      <div className="relative mx-auto w-full max-w-[1600px]">
        <div className="flex min-h-[54px] w-full items-center justify-between gap-1 rounded-full border border-white/80 bg-white/95 px-2.5 py-1.5 shadow-[0_10px_32px_rgba(16,27,53,0.12)] backdrop-blur-xl sm:min-h-[60px] sm:gap-1.5 sm:px-3 xl:min-h-[68px] xl:px-6">
          <Link
            href="/"
            onClick={selectNavItem}
            className="group flex shrink-0 items-center gap-1 rounded-xl px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            aria-label={t("JGE home")}
          >
            <span className="px-2 text-[1.35rem] font-black tracking-[-0.065em] text-[#101B35] transition group-hover:text-[#145DFF] xl:text-2xl">
              JGE
            </span>
            <span className="text-sm font-light text-slate-300 sm:text-base" aria-hidden="true">|</span>
          </Link>

          <nav aria-label={t("Main navigation")} className="hidden items-center gap-0.5 xl:flex">
            {navLinks()}
          </nav>

          <span aria-hidden="true" className="hidden h-6 w-px bg-slate-200 xl:block" />

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <button
              type="button"
              onClick={() => togglePanel("search")}
              aria-expanded={openPanel === "search"}
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[13px] font-semibold text-slate-600 transition duration-200 hover:bg-[#F1F5FB] hover:text-[#101B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            >
              <Search size={16} aria-hidden="true" />
              {t("Search")}
            </button>
            <button
              type="button"
              onClick={() => togglePanel("language")}
              aria-label={`${t("Choose a language")}, ${t("Current language")} ${currentLanguage.label}`}
              aria-expanded={openPanel === "language"}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[13px] font-semibold uppercase text-slate-600 transition duration-200 hover:bg-[#F1F5FB] hover:text-[#101B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
            >
              <Globe2 size={16} aria-hidden="true" />
              {language}
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-slate-200" />
            <div className="flex items-center gap-1.5">
              <a
                href="/login"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-200/90 bg-white/70 px-4 text-[13px] font-bold text-[#101B35] transition duration-200 hover:-translate-y-0.5 hover:border-[#145DFF]/30 hover:bg-[#F1F5FB] hover:text-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
              >
                {t("Log In")}
              </a>
              <a
                href="/signup"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#EAF1FF] px-4 text-[13px] font-bold text-[#145DFF] transition duration-200 hover:-translate-y-0.5 hover:bg-[#DCE8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]"
              >
                {t("Sign Up")}
              </a>
            </div>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-slate-200" />
            <a
              href="/book"
                className="group ml-2 inline-flex min-h-12 items-center gap-3 rounded-full border border-[#243759] bg-gradient-to-b from-[#172744] to-[#101B35] py-1.5 pl-5 pr-1.5 text-[13px] font-bold text-white shadow-[0_7px_18px_rgba(16,27,53,0.2)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(16,27,53,0.26)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2"
            >
              {t("Book an Appointment")}
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#FFE39A] to-[#FFD166] text-[#101B35] shadow-inner transition-transform group-hover:translate-x-0.5">
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </a>
          </div>

          <a
            href="/book"
            onClick={selectNavItem}
            aria-label={t("Book an Appointment")}
            className="ml-auto mr-1 inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#172744] to-[#101B35] px-3.5 text-xs font-bold text-white shadow-[0_5px_14px_rgba(16,27,53,0.18)] transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] xl:hidden"
          >
            <CalendarDays size={15} aria-hidden="true" />
            {t("Book")}
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? t("Close menu") : t("Open menu")}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((open) => !open);
              setOpenPanel(null);
            }}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-slate-200/90 bg-[#F7F9FC] text-[#101B35] transition hover:border-[#145DFF]/30 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] xl:hidden"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {openPanel && (
          <div className="absolute left-0 right-0 top-[calc(100%+0.6rem)] z-50 w-full overflow-hidden rounded-[1.35rem] border border-slate-200/80 bg-white p-3 shadow-[0_24px_70px_rgba(16,27,53,0.2)] sm:left-1/2 sm:right-auto sm:top-[calc(100%+0.75rem)] sm:w-[min(23rem,calc(100vw-2.5rem))] sm:-translate-x-1/2 sm:p-4">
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
                        selectNavItem();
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
                      onClick={selectNavItem}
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
          <div className="absolute left-0 right-0 top-[calc(100%+0.6rem)] z-40 max-h-[calc(100dvh-6rem)] w-full overflow-y-auto rounded-[1.35rem] border border-slate-200/80 bg-white p-3 shadow-[0_24px_70px_rgba(16,27,53,0.2)] sm:left-1/2 sm:right-auto sm:top-[calc(100%+0.75rem)] sm:w-[min(23rem,calc(100vw-2.5rem))] sm:-translate-x-1/2 xl:hidden">
            <nav aria-label={t("Mobile navigation")} className="space-y-1">
              {navLinks(true)}
            </nav>
            <div className="my-3 h-px bg-slate-100" />
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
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
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <a
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-3 text-sm font-bold text-[#101B35] transition hover:border-[#145DFF]/30 hover:bg-blue-50"
              >
                {t("Log In")}
              </a>
              <a
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full bg-[#EAF1FF] px-3 text-sm font-bold text-[#145DFF] transition hover:bg-[#DCE8FF]"
              >
                {t("Sign Up")}
              </a>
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
