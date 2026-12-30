import { NextResponse } from "next/server";
import { paypalAccessToken, paypalConfig, paypalOrderSignature, safeEqual, validatePayPalOrder } from "@/lib/server/paypal";
import { digitalBookDownloads } from "@/lib/server/digital-books";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const config = paypalConfig();
  if (!config) return NextResponse.json({ error: "PayPal is not connected yet. Please contact us to complete your order." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 });
  const record = body as Record<string, unknown>;
  const orderId = typeof record.orderId === "string" && /^[A-Z0-9-]{5,64}$/.test(record.orderId) ? record.orderId : "";
  const order = validatePayPalOrder(record.order);
  if (!orderId || !order) return NextResponse.json({ error: "Review your order details and try again." }, { status: 400 });
  const token = await paypalAccessToken(config);
  if (!token) return NextResponse.json({ error: "PayPal could not authorize this payment." }, { status: 502 });
  const expectedSignature = paypalOrderSignature(order, config.clientSecret);
  const detailsResponse = await fetch(`${config.baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
  });
  if (!detailsResponse.ok) return NextResponse.json({ error: "PayPal order could not be verified." }, { status: 400 });
  const details = await detailsResponse.json() as { status?: string; purchase_units?: Array<{ custom_id?: string; amount?: { value?: string; currency_code?: string }; payments?: { captures?: Array<{ id?: string; status?: string; amount?: { value?: string; currency_code?: string } }> } }> };
  const unit = details.purchase_units?.[0];
  const expectedAmount = (order.total / 100).toFixed(2);
  if (!unit?.custom_id || !safeEqual(unit.custom_id, expectedSignature) || unit.amount?.currency_code !== "USD" || unit.amount.value !== expectedAmount) {
    return NextResponse.json({ error: "PayPal order details did not match your cart." }, { status: 400 });
  }
  if (details.status === "COMPLETED") return NextResponse.json({ completed: true, downloads: digitalBookDownloads(order.ids, "paypal", orderId, config.clientSecret) });
  if (details.status !== "APPROVED") return NextResponse.json({ error: "PayPal has not approved this payment." }, { status: 400 });
  const response = await fetch(`${config.baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "PayPal-Request-Id": `capture-${orderId}` },
    body: "{}", cache: "no-store",
  });
  const result = await response.json().catch(() => null) as typeof details | null;
  const capture = result?.purchase_units?.[0]?.payments?.captures?.[0];
  if (!response.ok || result?.status !== "COMPLETED" || capture?.status !== "COMPLETED" || capture.amount?.currency_code !== "USD" || capture.amount.value !== expectedAmount) {
    return NextResponse.json({ error: "PayPal could not confirm the captured payment. Contact us before trying again." }, { status: 502 });
  }
  return NextResponse.json({ completed: true, downloads: digitalBookDownloads(order.ids, "paypal", orderId, config.clientSecret) });
}
