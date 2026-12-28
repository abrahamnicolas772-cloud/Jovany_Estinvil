import { NextResponse } from "next/server";
import { createAdminClient, sendEmail, sendSms } from "@/lib/server/integrations";
import { appointmentCalendarUrl, CONSULTATION_FEE_CENTS, hasAppointmentBookingConfig } from "@/lib/server/appointments";
import { paypalAccessToken, paypalConfig } from "@/lib/server/paypal";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!hasAppointmentBookingConfig()) return NextResponse.json({ error: "Online booking is not ready yet. Please contact JGE." }, { status: 503 });
  let body: { orderId?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 }); }
  const orderId = typeof body?.orderId === "string" && /^[A-Z0-9-]{5,64}$/.test(body.orderId) ? body.orderId : "";
  const config = paypalConfig();
  const calendarUrl = appointmentCalendarUrl();
  if (!orderId || !config || !calendarUrl) return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 });
  try {
    const admin = createAdminClient();
    const { data: record, error: findError } = await admin.from("consultation_appointments").select("id,payment_status,email,phone,language,sms_consent").eq("paypal_order_id", orderId).single();
    if (findError || !record) return NextResponse.json({ error: "Appointment payment could not be matched." }, { status: 404 });
    if (record.payment_status === "paid") return NextResponse.json({ completed: true, calendarUrl });
    const token = await paypalAccessToken(config);
    if (!token) throw new Error("PayPal authorization failed");
    const detailsResponse = await fetch(`${config.baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
    });
    if (!detailsResponse.ok) return NextResponse.json({ error: "PayPal payment could not be verified." }, { status: 400 });
    const details = await detailsResponse.json() as { status?: string; purchase_units?: Array<{ custom_id?: string; amount?: { currency_code?: string; value?: string }; payments?: { captures?: Array<{ id?: string; status?: string; amount?: { currency_code?: string; value?: string } }> } }> };
    const unit = details.purchase_units?.[0];
    if (unit?.custom_id !== `jge-consultation:${record.id}` || unit.amount?.currency_code !== "USD" || unit.amount.value !== "49.99") {
      return NextResponse.json({ error: "PayPal payment details did not match the appointment." }, { status: 400 });
    }
    let captured = details;
    if (details.status === "APPROVED") {
      const captureResponse = await fetch(`${config.baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "PayPal-Request-Id": `capture-${orderId}` },
        body: "{}", cache: "no-store",
      });
      if (!captureResponse.ok) return NextResponse.json({ error: "PayPal could not capture this payment. Contact JGE before trying again." }, { status: 502 });
      captured = await captureResponse.json() as typeof details;
    } else if (details.status !== "COMPLETED") {
      return NextResponse.json({ error: "PayPal has not approved this payment." }, { status: 400 });
    }
    const paidUnit = captured.purchase_units?.[0];
    const capture = paidUnit?.payments?.captures?.[0];
    if (captured.status !== "COMPLETED" || capture?.status !== "COMPLETED" || capture.amount?.currency_code !== "USD" || capture.amount.value !== "49.99" || !capture.id) {
      return NextResponse.json({ error: "PayPal has not confirmed the full appointment payment." }, { status: 502 });
    }
    const { error: updateError } = await admin.from("consultation_appointments").update({
      paypal_capture_id: capture.id, payment_status: "paid", status: "paid_waiting_scheduling",
      paid_at: new Date().toISOString(), updated_at: new Date().toISOString(), amount_cents: CONSULTATION_FEE_CENTS,
    }).eq("id", record.id).eq("payment_status", "awaiting_payment");
    if (updateError) throw updateError;
    const messages = {
      en: ["Your JGE consultation payment is confirmed", "Your $49.99 payment was verified. Choose an available 30-minute consultation time using this Google Calendar link: "],
      ht: ["Peman konsiltasyon JGE ou konfime", "Nou verifye peman $49.99 ou a. Chwazi yon lè konsiltasyon 30 minit ki disponib sou lyen Google Calendar sa a: "],
      fr: ["Paiement de votre consultation JGE confirmé", "Votre paiement de 49,99 $ a été vérifié. Choisissez un créneau de consultation de 30 minutes disponible via ce lien Google Calendar : "],
      es: ["Pago de consulta JGE confirmado", "Se verificó su pago de $49.99. Elija un horario disponible de consulta de 30 minutos mediante este enlace de Google Calendar: "],
    } as const;
    const copy = messages[record.language as keyof typeof messages] ?? messages.en;
    const nextStep = `${copy[1]}${calendarUrl}\n\nYour appointment is complete after Google Calendar confirms your selected time. Times use America/New_York.`;
    try {
      await sendEmail(record.email, copy[0], nextStep);
      if (record.sms_consent) await sendSms(record.phone, `${copy[0]}. ${copy[1]}${calendarUrl} Reply STOP to opt out.`);
    } catch {
      // Payment remains verified; the page still provides the calendar link.
    }
    return NextResponse.json({ completed: true, calendarUrl });
  } catch {
    return NextResponse.json({ error: "The secure payment confirmation is unavailable. Contact JGE before paying again." }, { status: 503 });
  }
}
