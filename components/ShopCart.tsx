"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Trash2 } from "lucide-react";
import { isBook, shopItems, bookTitle, editions, formats } from "@/lib/shop";
import { useLanguage } from "@/lib/i18n";
import ShopCheckout from "@/components/ShopCheckout";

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
  const books = shopItems.filter(isBook);
  const [selection, setSelection] = useState<string | null>(null);
  return <div className="space-y-10">
    <section aria-labelledby="books-title" className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-7 bg-gradient-to-br from-[#101B35] to-[#194884] p-6 text-white sm:p-10 md:grid-cols-[0.7fr_1.3fr] md:items-center">
        <div className="mx-auto w-full max-w-52">
          <div className="overflow-hidden rounded-r-lg border-l-[5px] border-[#FFD166] bg-white shadow-[12px_16px_30px_rgba(0,0,0,.3)]">
            <Image src="/books/28-steps-business-en.png" alt="28 Essential Steps to Build a Strong and Successful Business in the United States, by Jovany G. Estinvil" width={660} height={1000} priority className="block h-auto w-full" />
          </div>
          <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[.2em] text-blue-100">JGE <span className="px-1.5 text-[#FFD166]">|</span> LIMBIZ™</p>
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
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{editions.map(edition => <EditionCard key={edition.code} edition={edition} books={books} ids={ids} selection={selection} onSelect={setSelection} />)}</div>
        <a href="https://limbiz-test.vercel.app/books" target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-bold text-[#145DFF] underline">{t("Visit LIMBIZ Books")} ↗</a>
      </div>
    </section>
  </div>;
}


function EditionCard({ edition, books, ids, selection, onSelect }: { edition: typeof editions[number]; books: Array<{ id: string; edition: string; format: string; shipping: boolean; price: string }>; ids: string[]; selection: string | null; onSelect: (id: string) => void }) {
  const { t } = useLanguage();
  const item = books.find(book => book.id === selection && book.id.startsWith("book-" + edition.code + "-"));
  return <article className="flex flex-col rounded-2xl border border-slate-200 bg-[#F7F9FC] p-4">
    <div className="mx-auto mb-4 w-24 overflow-hidden rounded-r-md border-l-[3px] border-[#FFD166] bg-white shadow-md">
      <Image src={`/books/28-steps-business-${edition.code}.png`} alt={`${bookTitle} — ${t(edition.name)} edition`} width={660} height={1000} className="block h-auto w-full" />
    </div>
    <p className="text-[10px] font-bold uppercase tracking-widest text-[#145DFF]">{t("Language")}</p>
    <h4 className="mt-1 text-lg font-extrabold text-[#101B35]">{t(edition.name)}</h4>
    <div className="my-4 space-y-2">{formats.map(option => {
      const id = "book-" + edition.code + "-" + option.code;
      return <button type="button" key={option.code} aria-pressed={selection === id} onClick={() => onSelect(id)} className={"flex w-full flex-wrap items-center justify-between gap-1 rounded-xl border px-3 py-2 text-left text-xs font-semibold " + (selection === id ? "border-[#145DFF] bg-blue-50 text-[#101B35]" : "border-slate-200 bg-white text-slate-600")}>
      <span>{t(option.name)} {option.shipping && <span className="block text-[10px] text-[#145DFF]">{t("Free shipping")}</span>}</span><span>{"$" + (option.cents / 100).toFixed(2)}</span>
    </button>; })}</div>
    <button type="button" onClick={() => { if (item) save([...new Set([...ids, item.id])]); }} disabled={!item || ids.includes(item.id)} className="mt-auto rounded-full bg-[#101B35] px-4 py-3 text-sm font-bold text-white hover:bg-[#145DFF] disabled:opacity-60">{t(item && ids.includes(item.id) ? "Added to cart" : "Add to cart")}</button>
  </article>;
}

export function CartContents() {
  const ids = useCart();
  const { t } = useLanguage();
  return <div className="space-y-4">{ids.length === 0 ? <p className="rounded-2xl bg-white p-6 text-slate-600">{t("Your cart is empty.")}</p> : ids.map(id => {
    const item = shopItems.find(entry => entry.id === id);
    if (!item) return null;
    return <article key={id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div><h2 className="font-bold text-[#101B35]">{t(item.edition)} · {t(item.format)}</h2><p className="text-sm text-slate-600">{item.price}</p></div><button type="button" aria-label={t("Remove") + " " + t(item.format)} onClick={() => save(ids.filter(value => value !== id))} className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-600"><Trash2 size={16} /></button></article>;
  })}{ids.length > 0 && <Link href="/checkout" className="inline-flex w-full justify-center rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white hover:bg-[#145DFF]">{t("Proceed to checkout")}</Link>}<Link href="/shop" className="inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-[#101B35]">{t("Shop")}</Link></div>;
}

export function CheckoutReview() {
  return <ShopCheckout />;
}
