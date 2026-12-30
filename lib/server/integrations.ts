import "server-only";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

const gmailUser = process.env.GMAIL_USER?.trim();
const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
const gmailTransport = gmailUser && gmailAppPassword
  ? nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailAppPassword },
    })
  : null;

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server configuration is incomplete.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export function hasCoreBackendConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function sendEmail(to: string, subject: string, text: string, html?: string) {
  if (!gmailTransport || !gmailUser) return false;
  await gmailTransport.sendMail({ from: `JGE <${gmailUser}>`, to, subject, text, ...(html ? { html } : {}) });
  return true;
}

export function hasEmailConfig() {
  return Boolean(gmailTransport && gmailUser);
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
