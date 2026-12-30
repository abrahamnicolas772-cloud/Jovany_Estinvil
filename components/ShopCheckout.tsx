"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { bookEdition, getBookById, isBook } from "@/lib/shop";
import PayPalCheckoutButton from "@/components/PayPalCheckoutButton";
import type { DigitalDownload } from "@/lib/server/digital-books";

const storageKey = "jge-shop-cart";
const emptyCart = "[]";
function subscribeToCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("jge-cart-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("jge-cart-change", callback);
  };
}
function cartSnapshot() {
  try { return localStorage.getItem(storageKey) || emptyCart; } catch { return emptyCart; }
}
function validCartIds(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string" && Boolean(getBookById(id))).slice(0, 1) : [];
  } catch { return []; }
}
const publicKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
const stripePromise = publicKey ? loadStripe(publicKey) : null;
const inputStyle = { base: { color: "#17213A", fontFamily: "Plus Jakarta Sans, system-ui, sans-serif", fontSize: "14px", "::placeholder": { color: "#8791A6" } }, invalid: { color: "#b42318" } };

export default function ShopCheckout() {
  const ids = validCartIds(useSyncExternalStore(subscribeToCart, cartSnapshot, () => emptyCart));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [downloads, setDownloads] = useState<DigitalDownload[]>([]);
  const [deliveryNotice, setDeliveryNotice] = useState("");
  const [paymentMethods, setPaymentMethods] = useState({ stripe: false, paypal: false });
  useEffect(() => {
    let active = true;
    void fetch("/api/checkout/readiness", { cache: "no-store" })
      .then(response => response.ok ? response.json() as Promise<{ stripe?: boolean; paypal?: boolean }> : null)
      .then(result => { if (active && result) setPaymentMethods({ stripe: result.stripe === true, paypal: result.paypal === true }); })
      .catch(() => { if (active) setPaymentMethods({ stripe: false, paypal: false }); });
    return () => { active = false; };
  }, []);
  const items = ids.map(getBookById).filter((item): item is NonNullable<typeof item> => Boolean(item && isBook(item)));
  const total = items.reduce((sum, item) => sum + Math.round(Number(item.price.slice(1)) * 100), 0);
  const physical = items.some(item => item.shipping);

  if (complete) return <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10"><div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-700">✓</div><h2 className="mt-4 text-2xl font-bold text-[#101B35]">Payment completed</h2><p className="mt-2 text-sm text-slate-600">Your order is being processed.</p>{downloads.length > 0 && <div className="mx-auto mt-6 max-w-md rounded-xl border border-slate-200 bg-slate-50 p-4 text-left"><h3 className="text-sm font-bold text-[#101B35]">Your digital books</h3><p className="mt-1 text-xs text-slate-600">Download links expire in 24 hours. Save your files now.</p><div className="mt-3 space-y-2">{downloads.map((download) => <a key={download.id} href={download.url} className="block rounded-lg bg-[#101B35] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#145DFF]">Download {download.label}</a>)}</div></div>}{deliveryNotice && <p role="status" className="mx-auto mt-4 max-w-md text-sm text-amber-800">{deliveryNotice}</p>}<Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">Continue shopping</Link></section>;
  if (!items.length) return <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm"><p className="text-slate-600">Choose a book edition from the shop to continue to checkout.</p><Link href="/shop" className="mt-5 inline-flex rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">Return to shop</Link></section>;

  function completeOrder(links: DigitalDownload[] = [], deliveryMessage = "") {
    localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event("jge-cart-change"));
    setDownloads(links);
    setDeliveryNotice(deliveryMessage);
    setComplete(true);
  }

  return <Elements stripe={paymentMethods.stripe ? stripePromise : null} options={{ appearance: { theme: "stripe", variables: { colorPrimary: "#145DFF", colorText: "#101B35", borderRadius: "6px" } } }}><section className="relative grid w-full max-w-[900px] overflow-hidden rounded-xl border border-[#CFD9E8] bg-white shadow-[0_14px_38px_rgba(16,27,53,.12)] md:grid-cols-[.8fr_1.2fr]">
    <Link href="/shop" aria-label="Return to shop" className="absolute right-5 top-4 z-10 grid size-7 place-items-center rounded-md border border-slate-200 bg-white text-sm text-slate-500 transition hover:bg-slate-50">×</Link>
    <div className="bg-[#101B35] p-5 text-white sm:p-6"><h1 className="font-heading text-xl font-bold">Checkout</h1><p className="mt-0.5 text-xs text-blue-100">Secure payment</p>
      <p className="mt-5 text-xs leading-4 text-blue-100">Your payment details are encrypted and processed securely.</p>
      <div className="mt-5 border-t border-white/15 pt-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100">Order</p>{items.map(item => <p key={item.id} className="mt-1.5 text-xs">{bookEdition} · {item.edition} · {item.format} <span className="float-right font-semibold">{item.price}</span></p>)}</div>
      <p className="mt-3 flex justify-between border-t border-white/15 pt-3 text-sm"><span>Total</span><strong>${(total / 100).toFixed(2)}</strong></p>
      <p className="mt-4 text-[10px]">Privacy · <Link href="/policies/privacy" className="text-white underline underline-offset-2">Privacy Policy</Link></p>
      <Link href="/contact" className="mt-1.5 inline-block text-[10px] text-blue-100 underline underline-offset-2">Need help? Contact us</Link>
    </div>
    <div className="px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7">
      {notice && <p role="alert" className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-800">{notice}</p>}
      <form onSubmit={(event: FormEvent) => event.preventDefault()}>
        <label className="block text-[11px] font-semibold text-[#101B35]">Name on card / PayPal<input value={name} onChange={event => setName(event.target.value)} autoComplete="cc-name" required placeholder="Enter your full name" className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs outline-none focus:border-[#145DFF] focus:ring-2 focus:ring-blue-100" /></label>
        <label className="mt-3 block text-[11px] font-semibold text-[#101B35]">Card Number<div className="mt-1 flex h-9 items-center rounded-md border border-slate-300 bg-white px-3">{paymentMethods.stripe ? <CardNumberElement options={{ showIcon: true, placeholder: "0000 - 0000 - 0000 - 0000", style: inputStyle }} className="w-full text-xs" /> : <span className="text-[11px] text-slate-400">Card payments are temporarily unavailable</span>}</div></label>
        {paymentMethods.stripe && <div className="mt-3 grid grid-cols-[.58fr_1fr] gap-4"><label className="block text-[11px] font-semibold text-[#101B35]">CVV<div className="mt-1 flex h-9 items-center rounded-md border border-slate-300 bg-white px-3"><CardCvcElement options={{ style: inputStyle }} className="w-full text-xs" /></div></label><label className="block text-[11px] font-semibold text-[#101B35]">Card Expiration Date<div className="mt-1 flex h-9 items-center rounded-md border border-slate-300 bg-white px-3"><CardExpiryElement options={{ style: inputStyle }} className="w-full text-xs" /></div></label></div>}
        {physical && <div className="mt-4 grid grid-cols-2 gap-2"><label className="col-span-2 text-[10px] font-medium text-[#253653]">Shipping address<input required value={address} onChange={event => setAddress(event.target.value)} autoComplete="address-line1" className="mt-1 h-8 w-full rounded border border-[#AABBDD] bg-white/45 px-2" /></label><label className="text-[10px] font-medium text-[#253653]">City<input required value={city} onChange={event => setCity(event.target.value)} autoComplete="address-level2" className="mt-1 h-8 w-full rounded border border-[#AABBDD] bg-white/45 px-2" /></label><label className="text-[10px] font-medium text-[#253653]">State<input required value={state} onChange={event => setState(event.target.value)} autoComplete="address-level1" className="mt-1 h-8 w-full rounded border border-[#AABBDD] bg-white/45 px-2" /></label><label className="text-[10px] font-medium text-[#253653]">ZIP Code<input required value={postalCode} onChange={event => setPostalCode(event.target.value)} autoComplete="postal-code" className="mt-1 h-8 w-full rounded border border-[#AABBDD] bg-white/45 px-2" /></label><p className="self-end text-[10px] text-slate-500">United States</p></div>}
        <label className="mt-3 block text-[11px] font-semibold text-[#101B35]">Send invoice to<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required placeholder="Enter your email address here" className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs outline-none focus:border-[#145DFF] focus:ring-2 focus:ring-blue-100" /></label>
        {paymentMethods.stripe && <StripeSubmit ids={ids} name={name} email={email} address={address} city={city} state={state} postalCode={postalCode} busy={busy} setBusy={setBusy} setNotice={setNotice} onSuccess={completeOrder} />}
        {paymentMethods.paypal && paypalClientId && <div className="mt-4 border-t border-slate-100 pt-4"><p className="mb-3 text-center text-[10px] font-medium text-slate-500">Or pay securely with PayPal</p><PayPalCheckoutButton clientId={paypalClientId} order={{ ids, name, email, address, city, state, postalCode }} setBusy={setBusy} setNotice={setNotice} onSuccess={(links) => completeOrder(links)} /></div>}
        {!paymentMethods.stripe && !paymentMethods.paypal && <p className="mt-5 rounded-md bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">Online payment is temporarily unavailable. Contact JGE for help with your order.</p>}
      </form>
      <div className="mt-4 flex items-center justify-between text-xs"><Link href="/shop" className="text-slate-500 underline">← Back to shop</Link><Link href="/" className="font-semibold text-[#101B35] underline decoration-[#145DFF] underline-offset-2">Back to Home</Link></div>
    </div>
  </section></Elements>;
}

function StripeSubmit({ ids, name, email, address, city, state, postalCode, busy, setBusy, setNotice, onSuccess }: {
  ids: string[]; name: string; email: string; address: string; city: string; state: string; postalCode: string; busy: boolean;
  setBusy: (value: boolean) => void; setNotice: (value: string) => void; onSuccess: (downloads?: DigitalDownload[], deliveryMessage?: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const card = elements?.getElement(CardNumberElement);
  async function pay() {
    setNotice("");
    if (!stripe || !card) { setNotice("Secure card fields are still loading. Please wait a moment."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/shop/payment-intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, name, email, address, city, state, postalCode }) });
      const data = await response.json();
      if (!response.ok || typeof data.clientSecret !== "string" || typeof data.paymentIntentId !== "string") throw new Error(data.error || "Payment could not start.");
      const result = await stripe.confirmCardPayment(data.clientSecret, { payment_method: { card, billing_details: { name, email } } });
      if (result.error) throw new Error(result.error.message || "Card payment was declined.");
      if (result.paymentIntent?.status !== "succeeded") throw new Error("Payment needs another step. Please try again or contact us.");
      try {
        const delivery = await fetch("/api/shop/digital-download-links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentIntentId: data.paymentIntentId }) });
        const deliveryData = await delivery.json();
        if (!delivery.ok) throw new Error("Payment completed, but the download link could not be prepared.");
        const emailNotice = deliveryData.emailSent === true
          ? "A secure download link was also emailed to you."
          : "Your book is ready to download here. Email delivery is not configured yet.";
        onSuccess(Array.isArray(deliveryData.downloads) ? deliveryData.downloads : [], emailNotice);
      } catch {
        onSuccess([], "Your payment went through. Contact JGE for your digital download link; please do not pay again.");
        // Payment is already captured. Never prompt the customer to pay again for a delivery-link error.
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Payment could not be completed."); }
    finally { setBusy(false); }
  }
  return <button type="button" disabled={busy || !stripe || name.trim().length < 2 || !email.includes("@")} onClick={() => void pay()} className="mt-5 w-full rounded-md bg-[#101B35] px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-[#145DFF] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Processing…" : "Continue payment  ›"}</button>;
}
