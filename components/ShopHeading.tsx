"use client";
import { useLanguage } from "@/lib/i18n";
export default function ShopHeading({ title }: { title: string }) {
  const { t } = useLanguage();
  return <h1 className="mb-8 font-heading text-4xl font-extrabold tracking-tight text-[#101B35] sm:text-5xl">{t(title)}</h1>;
}
