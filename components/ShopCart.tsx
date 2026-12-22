"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BookOpen, ShoppingCart, Trash2 } from "lucide-react";
import { isBook, shopItems, bookTitle, editions, formats } from "@/lib/shop";
import { useLanguage } from "@/lib/i18n";

const key = "jge-shop-cart";
const event = "jge-cart-change";
const empty = "[]";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(event, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(event, callback); };
}
function snapshot() { try { return localStorage.getItem(key) || empty; } catch { return empty; } }
function readIds(raw: string): string[] {
  try { const parsed: unknown = JSON.parse(raw); return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string" && shopItems.some(item => item.id === id)) : []; } catch { return []; }
}
function save(ids: string[]) { localStorage.setItem(key, JSON.stringify(ids)); window.dispatchEvent(new Event(event)); }
function useCart() { const raw = useSyncExternalStore(subscribe, snapshot, () => empty); return readIds(raw); }

export function CartIcon({ onNavigate }: { onNavigate: () => void }) {
  const ids = useCart();
  const { t } = useLanguage();
  return <Link href="/cart" onClick={onNavigate} aria-label={t("Cart") + " (" + ids.length + ")"} className="relative grid size-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-[#101B35] transition hover:text-[#145DFF]">
    <ShoppingCart size={17} aria-hidden="true" />
    {ids.length > 0 && <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#145DFF] text-[10px] font-bold text-white">{ids.length}</span>}
  </Link>;
}

export function ShopCatalog() {
  const ids = useCart();
  const { t } = useLanguage();
  const services = shopItems.filter(item => !isBook(item));
  const books = shopItems.filter(isBook);
  return <div className="space-y-10">
    <section className="grid gap-5 md:grid-cols-3">{services.map(item => <article key={item.id} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-bold text-[#145DFF]">{t(item.price)}</p>
      <h2 className="mt-3 text-xl font-extrabold text-[#101B35]">{t(item.name)}</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">{t(item.description)}</p>
      <button type="button" onClick={() => save([...new Set([...ids, item.id])])} disabled={ids.includes(item.id)} className="mt-auto rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white hover:bg-[#145DFF] disabled:opacity-60">{t(ids.includes(item.id) ? "Added to cart" : "Add to cart")}</button>
    </article>)}</section>
    <section aria-labelledby="books-title" className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-7 bg-gradient-to-br from-[#101B35] to-[#194884] p-6 text-white sm:p-10 md:grid-cols-[0.7fr_1.3fr] md:items-center">
        <div className="mx-auto w-full max-w-52 rounded-r-xl border-l-8 border-[#E2B343] bg-gradient-to-br from-[#214F86] to-[#101B35] p-5 shadow-[12px_16px_30px_rgba(0,0,0,.3)]">
          <BookOpen className="text-[#FFD166]" size={27} aria-hidden="true" />
          <p className="mt-5 font-heading text-3xl font-black leading-none">28</p>
          <p className="mt-2 text-lg font-extrabold leading-tight">Essential Steps to Build a Strong and Successful Business in the United States</p>
          <p className="mt-5 text-[10px] font-bold tracking-widest text-[#FFD166]">J. G. ESTINVIL</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#FFD166]">{t("Featured Book")}</p>
          <h2 id="books-title" className="mt-3 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">{bookTitle}</h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100">A practical 28-step guide to help entrepreneurs establish and structure a successful business, with or without grants and funding.</p>
          <p className="mt-4 text-xs font-semibold text-blue-100">Author · J. G. ESTINVIL &nbsp; | &nbsp; Publisher · Limitless Biz Hub, LLC</p>
        </div>
      </div>
      <div className="p-5 sm:p-8">
        <h3 className="font-heading text-2xl font-extrabold text-[#101B35]">{t("Available Languages & Formats")}</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{editions.map(edition => <EditionCard key={edition.code} edition={edition} books={books} ids={ids} />)}</div>
        <a href="https://limbiz-test.vercel.app/books" target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-bold text-[#145DFF] underline">{t("Visit LIMBIZ Books")} ↗</a>
      </div>
    </section>
  </div>;
}


function EditionCard({ edition, books, ids }: { edition: typeof editions[number]; books: Array<{ id: string; edition: string; format: string; shipping: boolean; price: string }>; ids: string[] }) {
  const { t } = useLanguage();
  const [format, setFormat] = useState<typeof formats[number]["code"]>("ebook");
  const item = books.find(book => book.id === "book-" + edition.code + "-" + format);
  if (!item) return null;
  return <article className="flex flex-col rounded-2xl border border-slate-200 bg-[#F7F9FC] p-4">
    <p className="text-[10px] font-bold uppercase tracking-widest text-[#145DFF]">{t("Language")}</p>
    <h4 className="mt-1 text-lg font-extrabold text-[#101B35]">{t(edition.name)}</h4>
    <div className="my-4 space-y-2">{formats.map(option => <button type="button" key={option.code} aria-pressed={format === option.code} onClick={() => setFormat(option.code)} className={"flex w-full flex-wrap items-center justify-between gap-1 rounded-xl border px-3 py-2 text-left text-xs font-semibold " + (format === option.code ? "border-[#145DFF] bg-blue-50 text-[#101B35]" : "border-slate-200 bg-white text-slate-600")}>
      <span>{t(option.name)} {option.shipping && <span className="block text-[10px] text-[#145DFF]">{t("Free shipping")}</span>}</span><span>{"$" + (option.cents / 100).toFixed(2)}</span>
    </button>)}</div>
    <button type="button" onClick={() => save([...new Set([...ids, item.id])])} disabled={ids.includes(item.id)} className="mt-auto rounded-full bg-[#101B35] px-4 py-3 text-sm font-bold text-white hover:bg-[#145DFF] disabled:opacity-60">{t(ids.includes(item.id) ? "Added to cart" : "Add to cart")}</button>
  </article>;
}

export function CartContents() {
  const ids = useCart();
  const { t } = useLanguage();
  return <div className="space-y-4">{ids.length === 0 ? <p className="rounded-2xl bg-white p-6 text-slate-600">{t("Your cart is empty.")}</p> : ids.map(id => {
    const item = shopItems.find(entry => entry.id === id);
    if (!item) return null;
    return <article key={id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div><h2 className="font-bold text-[#101B35]">{t(item.name)}</h2><p className="text-sm text-slate-600">{isBook(item) ? t(item.edition) + " · " + t(item.format) + " · " + item.price : t(item.price)}</p></div>
      <div className="flex items-center gap-3">{isBook(item) ? <a href={item.href} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#101B35] px-4 py-2 text-sm font-bold text-white">{t("Visit LIMBIZ Books")} ↗</a> : <Link href={item.href} className="rounded-full bg-[#101B35] px-4 py-2 text-sm font-bold text-white">{t("Continue")}</Link>}
      <button type="button" aria-label={t("Remove") + " " + t(item.name)} onClick={() => save(ids.filter(value => value !== id))} className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-600"><Trash2 size={16} /></button></div>
    </article>;
  })}<Link href="/shop" className="inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-[#101B35]">{t("Shop")}</Link></div>;
}
