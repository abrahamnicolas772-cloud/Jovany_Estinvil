import { NextResponse } from "next/server";
import { paypalAccessToken, paypalConfig, paypalOrderSignature, validatePayPalOrder } from "@/lib/server/paypal";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const config = paypalConfig();
  if (!config) return NextResponse.json({ error: "PayPal is not connected yet. Please contact us to complete your order." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid order request." }, { status: 400 }); }
  const order = validatePayPalOrder(body);
  if (!order) return NextResponse.json({ error: "Review your name, email, books, and shipping details." }, { status: 400 });
  const token = await paypalAccessToken(config);
  if (!token) return NextResponse.json({ error: "PayPal could not authorize this payment." }, { status: 502 });
  const purchaseUnit: Record<string, unknown> = {
    custom_id: paypalOrderSignature(order, config.clientSecret),
    description: "JGE business book order",
    amount: {
      currency_code: "USD",
      value: (order.total / 100).toFixed(2),
      breakdown: { item_total: { currency_code: "USD", value: (order.total / 100).toFixed(2) } },
    },
    items: order.items.map((item) => ({
      name: `${item.edition} ${item.format} · 28 Essential Steps`,
      quantity: "1",
      unit_amount: { currency_code: "USD", value: item.price.slice(1) },
      category: item.shipping ? "PHYSICAL_GOODS" : "DIGITAL_GOODS",
    })),
  };
  if (order.physical) {
    purchaseUnit.shipping = {
      name: { full_name: order.name },
      address: { address_line_1: order.address, admin_area_2: order.city, admin_area_1: order.state, postal_code: order.postalCode, country_code: "US" },
    };
  }
  const response = await fetch(`${config.baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "PayPal-Request-Id": crypto.randomUUID() },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [purchaseUnit],
      application_context: { brand_name: "JGE", user_action: "PAY_NOW", shipping_preference: order.physical ? "SET_PROVIDED_ADDRESS" : "NO_SHIPPING" },
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null) as { name?: unknown; message?: unknown; details?: Array<{ issue?: unknown; description?: unknown }> } | null;
    const issue = typeof failure?.details?.[0]?.issue === "string" ? failure.details[0].issue : "";
    const description = typeof failure?.details?.[0]?.description === "string" ? failure.details[0].description : "";
    const providerMessage = [typeof failure?.name === "string" ? failure.name : "", issue, description || (typeof failure?.message === "string" ? failure.message : "")]
      .filter(Boolean).join(": ").slice(0, 300);
    return NextResponse.json({ error: providerMessage ? `PayPal order error: ${providerMessage}` : "PayPal could not create the order. Please try again." }, { status: 502 });
  }
  const result = await response.json() as { id?: unknown };
  if (typeof result.id !== "string") return NextResponse.json({ error: "PayPal returned an incomplete order." }, { status: 502 });
  return NextResponse.json({ orderId: result.id });
}
