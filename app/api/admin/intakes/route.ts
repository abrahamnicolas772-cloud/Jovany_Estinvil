import { NextResponse } from "next/server";
import { createAdminClient, createCheckoutSession, sendEmail } from "@/lib/server/integrations";
import { isJgeAdmin } from "@/lib/server/admin";

export async function GET() {
  if (!await isJgeAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("tax_intakes")
      .select("id,full_name,email,phone,service,status,estimated_fee_cents,form_data,created_at")
      .in("status", ["review_required", "awaiting_payment", "paid", "in_progress"])
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return NextResponse.json({ intakes: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Admin storage is not configured." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!await isJgeAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let body: { intakeId?: string; action?: string; finalFeeDollars?: number };
  try {
    const parsed = await request.json() as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    body = parsed as typeof body;
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body.intakeId || !["approve", "in_progress", "complete"].includes(String(body.action))) {
    return NextResponse.json({ error: "Choose a request and a valid action." }, { status: 400 });
  }
  let admin: ReturnType<typeof createAdminClient>;
  try { admin = createAdminClient(); } catch { return NextResponse.json({ error: "Admin storage is not configured." }, { status: 503 }); }
  const { data: intake } = await admin.from("tax_intakes").select("id,email,full_name,status")
    .eq("id", body.intakeId).maybeSingle();
  if (!intake) return NextResponse.json({ error: "Request not found." }, { status: 404 });

  if (body.action === "approve") {
    const amount = Number(body.finalFeeDollars);
    if (intake.status !== "review_required" || !Number.isFinite(amount) || amount < 1 || amount > 10000 || Math.round(amount) !== amount) {
      return NextResponse.json({ error: "Enter a whole-dollar final fee from $1 to $10,000 for a review request." }, { status: 400 });
    }
    try {
      const checkout = await createCheckoutSession({
        intakeId: intake.id, email: intake.email, amountDollars: amount,
        origin: process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin,
      });
      if (!checkout) return NextResponse.json({ error: "Stripe is not configured yet." }, { status: 503 });
      const { error } = await admin.from("tax_intakes").update({
        status: "awaiting_payment", estimated_fee_cents: amount * 100, stripe_checkout_session_id: checkout.id,
      }).eq("id", intake.id).eq("status", "review_required");
      if (error) return NextResponse.json({ error: "Could not save the approved fee." }, { status: 503 });
      let emailSent = false;
      try { emailSent = await sendEmail(intake.email, "Your JGE tax service review is complete", `Jovany reviewed your request. Your confirmed fee is $${amount}. Complete secure payment here: ${checkout.url}`); } catch { /* The checkout link remains available to the admin to share. */ }
      return NextResponse.json({ updated: true, checkoutUrl: checkout.url, emailSent });
    } catch {
      return NextResponse.json({ error: "Could not create the payment link." }, { status: 502 });
    }
  }

  const nextStatus = body.action === "complete" ? "complete" : "in_progress";
  const { error } = await admin.from("tax_intakes").update({ status: nextStatus }).eq("id", intake.id).in("status", ["paid", "in_progress"]);
  if (error) return NextResponse.json({ error: "Could not update the request." }, { status: 503 });
  return NextResponse.json({ updated: true, status: nextStatus });
}
