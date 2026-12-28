import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/server/integrations";
import { appointmentCalendarUrl, APPOINTMENT_POLICY_VERSION, CONSULTATION_FEE_CENTS, hasAppointmentBookingConfig, validateConsultationRequest } from "@/lib/server/appointments";
import { paypalAccessToken, paypalConfig } from "@/lib/server/paypal";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!hasAppointmentBookingConfig()) return NextResponse.json({ error: "Online booking is not ready yet. Please contact JGE to schedule." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid appointment request." }, { status: 400 }); }
  const data = validateConsultationRequest(body);
  if (!data) return NextResponse.json({ error: "Complete the required fields and accept the appointment policy." }, { status: 400 });
  const config = paypalConfig();
  const calendarUrl = appointmentCalendarUrl();
  if (!config || !calendarUrl) return NextResponse.json({ error: "Online booking is not ready yet. Please contact JGE to schedule." }, { status: 503 });
  try {
    const admin = createAdminClient();
    const { data: record, error } = await admin.from("consultation_appointments").insert({
      full_name: data.fullName, email: data.email, phone: data.phone, language: data.language,
      purpose: data.purpose, other_purpose: data.purpose === "other" ? data.otherPurpose : null,
      meeting_method: data.meetingMethod, reason: data.reason, sms_consent: data.smsConsent,
      policy_version: APPOINTMENT_POLICY_VERSION, policy_accepted_at: new Date().toISOString(),
      amount_cents: CONSULTATION_FEE_CENTS, payment_status: "awaiting_payment", status: "awaiting_payment",
    }).select("id").single();
    if (error || !record) throw new Error("Could not save appointment request");
    const token = await paypalAccessToken(config);
    if (!token) throw new Error("PayPal authorization failed");
    const response = await fetch(`${config.baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "PayPal-Request-Id": `jge-appointment-${record.id}` },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{ reference_id: record.id, custom_id: `jge-consultation:${record.id}`,
          description: "JGE 30-minute consultation appointment", amount: { currency_code: "USD", value: "49.99" } }],
        application_context: { brand_name: "JGE", user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING" },
      }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("PayPal order creation failed");
    const result = await response.json() as { id?: unknown };
    if (typeof result.id !== "string") throw new Error("PayPal order response incomplete");
    const { error: updateError } = await admin.from("consultation_appointments").update({ paypal_order_id: result.id, updated_at: new Date().toISOString() }).eq("id", record.id);
    if (updateError) throw updateError;
    return NextResponse.json({ orderId: result.id });
  } catch {
    return NextResponse.json({ error: "The secure appointment checkout is unavailable. Please contact JGE." }, { status: 503 });
  }
}
