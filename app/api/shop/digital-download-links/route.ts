import { NextResponse } from "next/server";
import { digitalBookDownloads } from "@/lib/server/digital-books";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Secure digital delivery is unavailable. Contact JGE." }, { status: 503 });
  let body: { paymentIntentId?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 }); }
  const id = typeof body.paymentIntentId === "string" && /^pi_[A-Za-z0-9]+$/.test(body.paymentIntentId) ? body.paymentIntentId : "";
  if (!id) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });

  const response = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${secret}` }, cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ error: "Payment could not be verified. Contact JGE before trying again." }, { status: 502 });
  const intent = await response.json() as { status?: string; metadata?: { order_type?: string; book_ids?: string } };
  if (intent.status !== "succeeded" || intent.metadata?.order_type !== "jge_book" || typeof intent.metadata.book_ids !== "string") {
    return NextResponse.json({ error: "Payment is not complete. No download is available yet." }, { status: 409 });
  }
  return NextResponse.json({ downloads: digitalBookDownloads(intent.metadata.book_ids.split(","), "stripe", id, secret) });
}
