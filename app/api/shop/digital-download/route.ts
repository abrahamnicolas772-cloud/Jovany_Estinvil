import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { digitalBookFile, verifyDigitalDownload } from "@/lib/server/digital-books";
import { paypalAccessToken, paypalConfig } from "@/lib/server/paypal";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  const paypal = paypalConfig();
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const paypalDownload = paypal ? verifyDigitalDownload(token, paypal.clientSecret) : null;
  const stripeDownload = stripeSecret ? verifyDigitalDownload(token, stripeSecret) : null;
  const download = paypalDownload || stripeDownload;
  if (!download) return NextResponse.json({ error: "This secure download link is invalid or expired. Contact JGE for help." }, { status: 403 });

  if (download.provider === "stripe") {
    if (!stripeSecret || !stripeDownload) return NextResponse.json({ error: "This secure download link is invalid or expired." }, { status: 403 });
    const response = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(download.paymentId)}`, {
      headers: { Authorization: `Bearer ${stripeSecret}` }, cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "Payment verification is unavailable. Contact JGE." }, { status: 502 });
    const intent = await response.json() as { status?: string; metadata?: { order_type?: string; book_ids?: string } };
    if (intent.status !== "succeeded" || intent.metadata?.order_type !== "jge_book" || !intent.metadata.book_ids?.split(",").includes(download.id)) {
      return NextResponse.json({ error: "This purchase does not include this eBook." }, { status: 403 });
    }
  } else {
    if (!paypal || !paypalDownload) return NextResponse.json({ error: "This secure download link is invalid or expired." }, { status: 403 });
    const accessToken = await paypalAccessToken(paypal);
    if (!accessToken) return NextResponse.json({ error: "Payment verification is unavailable. Contact JGE." }, { status: 502 });
    const response = await fetch(`${paypal.baseUrl}/v2/checkout/orders/${encodeURIComponent(download.paymentId)}`, {
      headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "Payment verification is unavailable. Contact JGE." }, { status: 502 });
    const order = await response.json() as { status?: string };
    if (order.status !== "COMPLETED") return NextResponse.json({ error: "This payment is not complete." }, { status: 403 });
  }

  const file = await readFile(path.join(process.cwd(), "private", "books", digitalBookFile(download.id)));
  const language = download.id.split("-")[1];
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="JGE-28-Essential-Steps-${language}.pdf"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
