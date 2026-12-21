import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/server/integrations";
import { immigrationIdentity, validForm, immigrationCalendarUrl } from "@/lib/server/immigration";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const identity = await immigrationIdentity();
  if (!identity) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  if (Number(request.headers.get("content-length") ?? 0) > 20000) return NextResponse.json({ error: "Request too large." }, { status: 413 });
  let body: { form?: unknown; path?: unknown; answers?: unknown; consent?: unknown; signature?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || !validForm(body.form) || !["information", "appointment"].includes(String(body.path)) || body.consent !== true
    || typeof body.signature !== "string" || body.signature.trim().length < 2 || body.signature.length > 160
    || (body.path === "information" && (typeof body.answers !== "string" || !body.answers.trim() || body.answers.length > 12000))) {
    return NextResponse.json({ error: "Complete the required fields and acknowledgment." }, { status: 400 });
  }
  const appointment = body.path === "appointment";
  const fee = Number(process.env.JGE_IMMIGRATION_FEE_CENTS);
  if (appointment && (!Number.isSafeInteger(fee) || fee < 1 || !process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET || !immigrationCalendarUrl())) {
    return NextResponse.json({ error: "Appointment payment is not configured yet. Please contact JGE." }, { status: 503 });
  }
  try {
    const admin = createAdminClient();
    const { data: record, error } = await admin.from("immigration_requests").insert({
      user_id: identity.id, form_id: body.form, path: body.path, status: appointment ? "awaiting_payment" : "submitted",
      answers: appointment ? null : String(body.answers).trim(), acknowledgment_name: body.signature.trim(), notice_accepted_at: new Date().toISOString(),
    }).select("id").single();
    if (error || !record) throw new Error("Storage unavailable");
    if (!appointment) return NextResponse.json({ saved: true, id: record.id });
    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const fields = new URLSearchParams({ mode: "payment", "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd", "line_items[0][price_data][unit_amount]": String(fee),
      "line_items[0][price_data][product_data][name]": `JGE administrative form preparation ${body.form}`,
      "customer_email": identity.email, "metadata[immigration_id]": record.id,
      success_url: `${origin}/immigration-services?payment=checking`, cancel_url: `${origin}/immigration-services?payment=cancelled` });
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Idempotency-Key": record.id,
    }, body: fields });
    if (!response.ok) throw new Error("Checkout unavailable");
    const session = await response.json() as { id?: string; url?: string };
    if (!session.id || !session.url) throw new Error("Checkout unavailable");
    const { error: updateError } = await admin.from("immigration_requests").update({ stripe_session_id: session.id }).eq("id", record.id);
    if (updateError) throw updateError;
    return NextResponse.json({ checkoutUrl: session.url });
  } catch { return NextResponse.json({ error: "The secure service is unavailable. Please contact JGE." }, { status: 503 }); }
}
