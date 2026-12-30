import { NextResponse } from "next/server";
import { getBookById } from "@/lib/shop";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    return NextResponse.json({ error: "Card payment is not connected yet. Please contact us to complete your order." }, { status: 503 });
  }

  let body: { ids?: unknown; email?: unknown; name?: unknown; address?: unknown; city?: unknown; state?: unknown; postalCode?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment request." }, { status: 400 }); }
  const ids = Array.isArray(body.ids) ? [...new Set(body.ids)] : [];
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!ids.length || ids.length > 12 || ids.some((id) => !getBookById(id)) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 2 || name.length > 100) {
    return NextResponse.json({ error: "Enter a valid name and email, then review the books in your order." }, { status: 400 });
  }
  const items = ids.map((id) => getBookById(id)!);
  const amount = items.reduce((sum, item) => sum + Math.round(Number(item.price.slice(1)) * 100), 0);
  const physical = items.some((item) => item.shipping);
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const state = typeof body.state === "string" ? body.state.trim() : "";
  const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";
  if (physical && (!address || !city || !state || !postalCode)) return NextResponse.json({ error: "Enter the shipping address for your printed book." }, { status: 400 });

  const fields = new URLSearchParams({ amount: String(amount), currency: "usd", "payment_method_types[0]": "card", receipt_email: email,
    "metadata[order_type]": "jge_book", "metadata[book_ids]": ids.join(","), "metadata[customer_name]": name });
  fields.set("metadata[customer_email]", email);
  fields.set("description", `JGE book order: ${items.map((item) => `${item.edition} ${item.format}`).join(", ")}`);
  if (physical) {
    fields.set("shipping[name]", name);
    fields.set("shipping[address][line1]", address);
    fields.set("shipping[address][city]", city);
    fields.set("shipping[address][state]", state);
    fields.set("shipping[address][postal_code]", postalCode);
    fields.set("shipping[address][country]", "US");
  }
  const response = await fetch("https://api.stripe.com/v1/payment_intents", { method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Idempotency-Key": crypto.randomUUID() }, body: fields });
  if (!response.ok) return NextResponse.json({ error: "Stripe could not prepare this payment. Please try again." }, { status: 502 });
  const intent = await response.json() as { id?: string; client_secret?: string };
  if (!intent.id || !intent.client_secret) return NextResponse.json({ error: "Stripe returned an incomplete payment form." }, { status: 502 });
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { createAdminClient } = await import("@/lib/server/integrations");
      const { error } = await createAdminClient().from("shop_orders").insert({
        stripe_payment_intent_id: intent.id,
        customer_email: email,
        customer_name: name,
        item_ids: ids,
        shipping_address: physical ? { line1: address, city, state, postal_code: postalCode, country: "US" } : null,
        status: "awaiting_payment",
      });
      if (error) throw error;
    } catch {
      return NextResponse.json({ error: "Secure order storage is unavailable. Please try again later." }, { status: 503 });
    }
  }
  return NextResponse.json({ clientSecret: intent.client_secret, paymentIntentId: intent.id });
}
