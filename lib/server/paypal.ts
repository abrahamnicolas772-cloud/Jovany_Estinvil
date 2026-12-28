import { createHmac, timingSafeEqual } from "node:crypto";
import { getBookById } from "@/lib/shop";

export type PayPalBookOrder = {
  ids: string[];
  name: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  physical: boolean;
  total: number;
  items: NonNullable<ReturnType<typeof getBookById>>[];
};

export function paypalConfig() {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const baseUrl = process.env.PAYPAL_MODE === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
  return { clientId, clientSecret, baseUrl };
}

export function validatePayPalOrder(value: unknown): PayPalBookOrder | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const ids = Array.isArray(body.ids) ? [...new Set(body.ids)] : [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!ids.length || ids.length > 12 || ids.some((id) => typeof id !== "string" || !getBookById(id)) ||
      name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return null;
  const items = ids.map((id) => getBookById(id)!).filter(Boolean);
  const total = items.reduce((sum, item) => sum + Math.round(Number(item.price.slice(1)) * 100), 0);
  const physical = items.some((item) => item.shipping);
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const state = typeof body.state === "string" ? body.state.trim() : "";
  const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";
  if (physical && (!address || address.length > 200 || !city || city.length > 100 || !state || state.length > 100 || !/^[0-9A-Za-z -]{3,12}$/.test(postalCode))) return null;
  return { ids: ids as string[], name, email, address, city, state, postalCode, physical, total, items };
}

export function paypalOrderSignature(order: PayPalBookOrder, secret: string) {
  const shipping = order.physical ? [order.address, order.city, order.state, order.postalCode] : [];
  const canonical = JSON.stringify([order.ids, order.name, order.email, shipping, order.total]);
  return createHmac("sha256", secret).update(canonical).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function paypalAccessToken(config: NonNullable<ReturnType<typeof paypalConfig>>) {
  const response = await fetch(`${config.baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) return null;
  const result = await response.json() as { access_token?: unknown };
  return typeof result.access_token === "string" ? result.access_token : null;
}
