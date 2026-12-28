import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient, sendEmail, sendSms } from "@/lib/server/integrations";

function validSignature(payload: string, header: string, secret: string) {
  const parts = header.split(",").map((item) => item.split("=", 2));
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!timestamp || !Number.isFinite(Number(timestamp)) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest();
  return signatures.some((signature) => {
    if (!signature || !/^[a-f\d]{64}$/i.test(signature)) return false;
    return timingSafeEqual(expected, Buffer.from(signature, "hex"));
  });
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();
  if (!secret || !validSignature(payload, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let event: { type?: string; data?: { object?: { id?: string; status?: string; payment_status?: string; payment_intent?: string; metadata?: { intake_id?: string; immigration_id?: string; order_type?: string } } } };
  try {
    const parsed = JSON.parse(payload) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return NextResponse.json({ error: "Invalid event." }, { status: 400 });
    event = parsed as typeof event;
  } catch { return NextResponse.json({ error: "Invalid event." }, { status: 400 }); }
  const object = event.data?.object;
  const paidCheckout = event.type === "checkout.session.completed" && object?.payment_status === "paid";
  const paidIntent = event.type === "payment_intent.succeeded" && object?.status === "succeeded";
  if (!paidCheckout && !paidIntent) {
    return NextResponse.json({ received: true });
  }

  const session = object!;
  if (session.metadata?.order_type === "jge_book" && session.id) {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ received: true });
    const { error } = await createAdminClient().from("shop_orders").update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("stripe_payment_intent_id", session.id).eq("status", "awaiting_payment");
    return NextResponse.json(error ? { error: "Could not record order payment." } : { received: true }, { status: error ? 500 : 200 });
  }
  if (session.metadata?.immigration_id && session.id) {
    const { error } = await createAdminClient().from("immigration_requests").update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", session.metadata.immigration_id).eq("stripe_session_id", session.id).eq("status", "awaiting_payment");
    return NextResponse.json(error ? { error: "Could not record payment." } : { received: true }, { status: error ? 500 : 200 });
  }
  const intakeId = session.metadata?.intake_id;
  if (!intakeId || !session.id) return NextResponse.json({ error: "Missing checkout reference." }, { status: 400 });
  const admin = createAdminClient();
  const { data: intake } = await admin.from("tax_intakes").select("id,email,phone,full_name,sms_consent,status").eq("id", intakeId).maybeSingle();
  if (!intake) return NextResponse.json({ error: "Intake not found." }, { status: 404 });
  if (intake.status === "paid") return NextResponse.json({ received: true });

  const { data: updated, error } = await admin.from("tax_intakes").update({
    status: "paid",
    stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
    paid_at: new Date().toISOString(),
  }).eq("id", intakeId).eq("stripe_checkout_session_id", session.id).eq("status", "awaiting_payment").select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update payment status." }, { status: 500 });
  if (!updated) return NextResponse.json({ received: true });

  try { await sendEmail(intake.email, "JGE payment confirmed", "Your payment was received. Sign in to your JGE client account to upload your tax documents securely."); } catch { /* Payment state remains authoritative even if email is unavailable. */ }
  if (intake.sms_consent) {
    try { await sendSms(intake.phone, "JGE received your payment. Sign in to your secure client account to upload tax documents. Reply STOP to opt out."); } catch { /* Notification can be retried separately. */ }
  }
  const notifyPhone = process.env.JGE_NOTIFICATION_PHONE;
  if (notifyPhone) {
    try { await sendSms(notifyPhone, `Payment received for ${intake.full_name}'s JGE tax service.`); } catch { /* Notification can be retried separately. */ }
  }
  return NextResponse.json({ received: true });
}
