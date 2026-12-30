"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { isBook, shopItems, bookTitle, bookEdition, editions, formats } from "@/lib/shop";
import { useLanguage } from "@/lib/i18n";
import ShopCheckout from "@/components/ShopCheckout";

const cartKey = "jge-shop-cart";

export function ShopCatalog() {
  const { t } = useLanguage();
  const router = useRouter();
  const books = shopItems.filter(isBook);
  const [selection, setSelection] = useState<string | null>(null);

  function checkout(id: string) {
    // A direct checkout replaces any prior selection, so the customer only buys
    // the single language/format they selected on this card.
    localStorage.setItem(cartKey, JSON.stringify([id]));
    window.dispatchEvent(new Event("jge-cart-change"));
    router.push("/checkout");
  }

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
          <span className="inline-flex rounded-full border border-[#FFD166]/40 bg-[#FFD166]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-[#FFD166]">{bookEdition}</span>
          <p className="mt-3 text-xs font-bold uppercase tracking-[.2em] text-[#FFD166]">{t("Featured Book")}</p>
          <h2 id="books-title" className="mt-3 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">{bookTitle}</h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100">A practical 28-step guide to help entrepreneurs establish and structure a successful business, with or without grants and funding.</p>
          <p className="mt-4 text-xs font-semibold text-blue-100">Author · J. G. ESTINVIL &nbsp; | &nbsp; Publisher · Limitless Biz Hub, LLC</p>
        </div>
      </div>
      <div className="p-5 sm:p-8">
        <h3 className="font-heading text-2xl font-extrabold text-[#101B35]">{t("Available Languages & Formats")}</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{editions.map(edition => <EditionCard key={edition.code} edition={edition} books={books} selection={selection} onSelect={setSelection} onCheckout={checkout} />)}</div>
        <a href="https://limbiz-test.vercel.app/books" target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-bold text-[#145DFF] underline">{t("Visit LIMBIZ Books")} ↗</a>
      </div>
    </section>
  </div>;
}

function EditionCard({ edition, books, selection, onSelect, onCheckout }: {
  edition: typeof editions[number];
  books: Array<{ id: string; edition: string; format: string; shipping: boolean; price: string }>;
  selection: string | null;
  onSelect: (id: string) => void;
  onCheckout: (id: string) => void;
}) {
  const { t } = useLanguage();
  const item = books.find(book => book.id === selection && book.id.startsWith("book-" + edition.code + "-"));
  return <article className="flex flex-col rounded-2xl border border-slate-200 bg-[#F7F9FC] p-4">
    <div className="mx-auto mb-4 w-24 overflow-hidden rounded-r-md border-l-[3px] border-[#FFD166] bg-white shadow-md">
      <Image src={`/books/28-steps-business-${edition.code}.png`} alt={`${bookTitle} — ${t(edition.name)} edition`} width={660} height={1000} className="block h-auto w-full" />
    </div>
    <p className="text-[10px] font-bold uppercase tracking-widest text-[#145DFF]">{bookEdition} · {t("Language")}</p>
    <h4 className="mt-1 text-lg font-extrabold text-[#101B35]">{t(edition.name)}</h4>
    <div className="my-4 space-y-2">{formats.map(option => {
      const id = "book-" + edition.code + "-" + option.code;
      return <button type="button" key={option.code} aria-pressed={selection === id} onClick={() => onSelect(id)} className={"flex w-full flex-wrap items-center justify-between gap-1 rounded-xl border px-3 py-2 text-left text-xs font-semibold " + (selection === id ? "border-[#145DFF] bg-blue-50 text-[#101B35]" : "border-slate-200 bg-white text-slate-600")}>
        <span>{t(option.name)} {option.shipping && <span className="block text-[10px] text-[#145DFF]">{t("Free shipping")}</span>}</span><span>{"$" + (option.cents / 100).toFixed(2)}</span>
      </button>;
    })}</div>
    <button type="button" onClick={() => { if (item) onCheckout(item.id); }} disabled={!item} className="mt-auto rounded-full bg-[#101B35] px-4 py-3 text-sm font-bold text-white hover:bg-[#145DFF] disabled:cursor-not-allowed disabled:opacity-50">{t("Proceed to checkout")}</button>
  </article>;
}

export function CheckoutReview() {
  return <ShopCheckout />;
}
