import { NextResponse } from "next/server";
import { isJgeAdmin } from "@/lib/server/admin";
import { createAdminClient } from "@/lib/server/integrations";

export async function GET() {
  if (!await isJgeAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("consultation_appointments")
      .select("id,full_name,email,phone,language,purpose,meeting_method,payment_status,status,amount_cents,paid_at,scheduled_start,reschedule_count,reschedule_window_opened_at,reschedule_deadline,completed_at,credit_issued_at,credit_expires_at,credit_redeemed_at,admin_note,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return NextResponse.json({ appointments: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Appointment storage is not configured." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!await isJgeAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let body: { id?: string; action?: string; scheduledStart?: string; note?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body.id || !/^[0-9a-f-]{36}$/i.test(body.id) || !["schedule", "reschedule", "complete", "no-show", "issue-credit", "redeem-credit", "mark-refunded", "provider-cancel", "customer-cancel"].includes(String(body.action))) {
    return NextResponse.json({ error: "Choose an appointment and a valid action." }, { status: 400 });
  }
  try {
    const admin = createAdminClient();
    const { data: item, error: readError } = await admin.from("consultation_appointments").select("*").eq("id", body.id).single();
    if (readError || !item) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    const now = new Date();
    let update: Record<string, unknown> = { updated_at: now.toISOString() };
    if (body.action === "schedule" || body.action === "reschedule") {
      const when = body.scheduledStart ? new Date(body.scheduledStart) : null;
      if (!when || !Number.isFinite(when.getTime()) || when <= now) return NextResponse.json({ error: "Choose a future appointment time." }, { status: 400 });
      if (body.action === "schedule") {
        const providerReplacement = item.status === "cancelled" && String(item.admin_note || "").toLowerCase().includes("provider cancellation");
        if (item.payment_status !== "paid" || (item.status !== "paid_waiting_scheduling" && !providerReplacement)) return NextResponse.json({ error: "Only verified paid appointments waiting for scheduling or a provider replacement can be scheduled." }, { status: 409 });
        update = { ...update, scheduled_start: when.toISOString(), status: "scheduled", admin_note: providerReplacement ? item.admin_note : null };
      } else {
        const providerReplacement = item.status === "cancelled" && String(item.admin_note || "").toLowerCase().includes("provider cancellation");
        const customerCancelled = item.status === "cancelled" && Boolean(item.reschedule_window_opened_at) && !providerReplacement;
        if (item.payment_status !== "paid" || (!providerReplacement && !customerCancelled && !["scheduled", "no_show"].includes(item.status)) || (!providerReplacement && item.reschedule_count !== 0) || !item.scheduled_start) return NextResponse.json({ error: "This appointment is not eligible for another reschedule." }, { status: 409 });
        const old = new Date(item.scheduled_start);
        const windowStart = item.reschedule_window_opened_at ? new Date(item.reschedule_window_opened_at) : old;
        const withinSevenDays = providerReplacement || now.getTime() <= windowStart.getTime() + 7 * 24 * 60 * 60 * 1000;
        const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
        if (!withinSevenDays && !note.toLowerCase().includes("no availability")) return NextResponse.json({ error: "The seven-day window has passed. Add a no-availability exception note if no reasonable replacement slot was available." }, { status: 409 });
        const history = Array.isArray(item.reschedule_history) ? item.reschedule_history : [];
        update = { ...update, scheduled_start: when.toISOString(), status: "scheduled", reschedule_count: providerReplacement ? item.reschedule_count : 1,
          original_appointment_at: providerReplacement ? item.original_appointment_at : item.original_appointment_at || item.scheduled_start,
          reschedule_window_opened_at: providerReplacement ? null : item.reschedule_window_opened_at || (item.status === "no_show" ? now.toISOString() : null),
          reschedule_deadline: providerReplacement ? null : new Date((item.reschedule_window_opened_at ? new Date(item.reschedule_window_opened_at).getTime() : now.getTime()) + 7 * 24 * 60 * 60 * 1000).toISOString(),
          reschedule_history: [...history, { from: item.scheduled_start, to: when.toISOString(), at: now.toISOString(), exception_note: note || null }] };
      }
    } else if (body.action === "complete") {
      if (item.status !== "scheduled" || item.payment_status !== "paid") return NextResponse.json({ error: "Only a paid scheduled consultation can be marked complete." }, { status: 409 });
      update = { ...update, status: "completed", completed_at: now.toISOString() };
    } else if (body.action === "no-show") {
      if (item.status !== "scheduled" || item.payment_status !== "paid") return NextResponse.json({ error: "Only a paid scheduled consultation can be marked missed." }, { status: 409 });
      update = { ...update, status: "no_show", reschedule_window_opened_at: now.toISOString(), reschedule_deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString() };
    } else if (body.action === "customer-cancel") {
      if (item.status !== "scheduled" || item.payment_status !== "paid") return NextResponse.json({ error: "Only a paid scheduled appointment can be canceled." }, { status: 409 });
      update = { ...update, status: "cancelled", reschedule_window_opened_at: now.toISOString(), reschedule_deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(), admin_note: body.note?.trim().slice(0, 500) || "Customer cancellation recorded." };
    } else if (body.action === "issue-credit") {
      if (item.status !== "completed" || item.credit_issued_at) return NextResponse.json({ error: "A credit can only be issued once after a completed consultation." }, { status: 409 });
      const completed = new Date(item.completed_at || now);
      update = { ...update, credit_issued_at: now.toISOString(), credit_expires_at: new Date(completed.getTime() + 31 * 24 * 60 * 60 * 1000).toISOString(), admin_note: body.note?.trim().slice(0, 500) || null };
    } else if (body.action === "redeem-credit") {
      if (!item.credit_issued_at || item.credit_redeemed_at || !item.credit_expires_at || new Date(item.credit_expires_at) <= now) return NextResponse.json({ error: "This credit is unavailable, expired, or already used." }, { status: 409 });
      update = { ...update, credit_redeemed_at: now.toISOString(), admin_note: body.note?.trim().slice(0, 500) || null };
    } else if (body.action === "provider-cancel") {
      if (item.payment_status !== "paid" || !["paid_waiting_scheduling", "scheduled"].includes(item.status)) return NextResponse.json({ error: "This appointment cannot be canceled in its current state." }, { status: 409 });
      update = { ...update, status: "cancelled", admin_note: `Provider cancellation. ${body.note?.trim().slice(0, 400) || "Contact customer about refund or replacement."}` };
    } else if (body.action === "mark-refunded") {
      if (item.payment_status !== "paid" || !item.paypal_capture_id) return NextResponse.json({ error: "A verified PayPal capture is required." }, { status: 409 });
      if (!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) return NextResponse.json({ error: "PayPal refund credentials are not configured." }, { status: 503 });
      const base = process.env.PAYPAL_MODE === "sandbox" ? "https://api-m.sandbox.paypal.com" : "https://api-m.paypal.com";
      const auth = await fetch(`${base}/v1/oauth2/token`, { method: "POST", headers: { Authorization: `Basic ${Buffer.from(`${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials", cache: "no-store" });
      const authData = await auth.json() as { access_token?: string };
      if (!auth.ok || !authData.access_token) return NextResponse.json({ error: "PayPal refund authorization failed." }, { status: 502 });
      const refund = await fetch(`${base}/v2/payments/captures/${encodeURIComponent(item.paypal_capture_id)}/refund`, { method: "POST", headers: { Authorization: `Bearer ${authData.access_token}`, "Content-Type": "application/json", "PayPal-Request-Id": `jge-refund-${item.id}` }, body: JSON.stringify({ amount: { currency_code: "USD", value: "49.99" }, note_to_payer: "JGE consultation appointment refund" }), cache: "no-store" });
      if (!refund.ok) return NextResponse.json({ error: "PayPal could not complete the refund. Check the PayPal transaction before retrying." }, { status: 502 });
      update = { ...update, payment_status: "refunded", status: "cancelled", admin_note: body.note?.trim().slice(0, 500) || "Full PayPal refund issued." };
    }
    const { error: updateError } = await admin.from("consultation_appointments").update(update).eq("id", item.id);
    if (updateError) throw updateError;
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json({ error: "Could not update this appointment." }, { status: 503 });
  }
}
