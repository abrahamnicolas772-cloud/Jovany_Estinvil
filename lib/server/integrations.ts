import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server configuration is incomplete.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export function hasCoreBackendConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function sendEmail(to: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!response.ok) throw new Error("Email provider rejected the message.");
  return true;
}

export async function sendSms(to: string, body: string) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM_NUMBER: from } = process.env;
  if (!sid || !token || !from || !to) return false;
  const data = new URLSearchParams({ To: to, From: from, Body: body });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: data,
  });
  if (!response.ok) throw new Error("SMS provider rejected the message.");
  return true;
}

export async function createCheckoutSession(args: { intakeId: string; email: string; amountDollars: number; origin: string }) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return null;
  const fields: Record<string, string> = {
    mode: "payment",
    "payment_method_types[0]": "card",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(Math.round(args.amountDollars * 100)),
    "line_items[0][price_data][product_data][name]": "2026 Federal Tax Preparation",
    "line_items[0][price_data][product_data][description]": "Tax preparation fee confirmed by Jovany G. Estinvil",
    customer_email: args.email,
    client_reference_id: args.intakeId,
    "metadata[intake_id]": args.intakeId,
    success_url: `${args.origin}/account?payment=success`,
    cancel_url: `${args.origin}/book?payment=cancelled`,
  };
  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
  });
  if (!response.ok) throw new Error("Payment provider could not create checkout.");
  const session = await response.json() as { id?: string; url?: string };
  if (!session.id || !session.url) throw new Error("Payment provider returned an incomplete checkout session.");
  return session;
}
