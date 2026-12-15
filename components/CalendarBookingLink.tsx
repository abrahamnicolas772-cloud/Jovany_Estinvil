"use client";

import { CalendarDays } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function CalendarBookingLink() {
  const { t } = useLanguage();
  const raw = process.env.NEXT_PUBLIC_GOOGLE_BOOKING_URL;
  let url: URL | null = null;
  try { if (raw) url = new URL(raw); } catch { return null; }
  if (!url || url.protocol !== "https:" || !["calendar.google.com", "calendar.app.google"].includes(url.hostname)) return null;
  return <div className="mx-auto max-w-xl px-4 pb-10 text-center"><a href={url.toString()} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#101B35] px-5 text-sm font-bold text-white hover:bg-[#145DFF]"><CalendarDays size={17} aria-hidden="true" />{t("Open Google Calendar booking")}</a></div>;
}
