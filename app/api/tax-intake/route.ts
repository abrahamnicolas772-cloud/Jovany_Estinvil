import { NextResponse } from "next/server";
import { site } from "@/lib/content";
import { createAdminClient, createCheckoutSession, sendEmail, sendSms } from "@/lib/server/integrations";
import { policyRelease } from "@/lib/server/policy-release";
import { recordPolicyAcceptance } from "@/lib/server/policy-acceptance";

type Intake = Record<string, unknown> & {
  service?: string; fullName?: string; email?: string; phone?: string; incomes?: string[];
  taxYear?: string;
  otherIncomeTypes?: string[]; workTypes?: string[]; pending?: Record<string, { waiting?: string; count?: string; exact?: string }>;
};

function count(choice: unknown, exact: unknown) {
  const value = choice === "6+" ? Number(exact) : Number(choice || 0);
  return Number.isInteger(value) && value >= 0 && value <= 99 ? value : 0;
}

function validCount(choice: unknown, exact: unknown) {
  if (choice === "") return true;
  if (["0", "1", "2", "3", "4", "5"].includes(String(choice))) return true;
  return choice === "6+" && /^\d{1,2}$/.test(String(exact ?? "")) && Number(exact) >= 6 && Number(exact) <= 99;
}

function calculate(form: Intake) {
  const pending = form.pending ?? {};
  const total = (key: string, choiceKey: string, exactKey: string) => count(form[choiceKey], form[exactKey])
    + (pending[key]?.waiting === "yes" ? count(pending[key]?.count, pending[key]?.exact) : 0);
  const w2 = total("w2", "w2", "w2Exact");
  const nec = total("nec", "nec", "necExact");
  const k = total("k", "k", "kExact");
  const misc = total("misc", "misc", "miscExact");
  const interest = total("interest", "interest", "interestExact");
  const dividends = total("dividends", "dividends", "dividendsExact");
  const retirement = total("retirement", "retirement", "retirementExact");
  const social = total("socialSecurity", "socialSecurity", "socialSecurityExact");
  const unemployment = total("unemployment", "unemployment", "unemploymentExact");
  const investments = total("investments", "investments", "investmentsExact");
  const dependents = count(form.dependents, form.dependentExact);
  const selfEmployed = form.freelance === "yes" || form.incomes?.includes("Self-employment / Freelance") || form.service === "self-employed-freelance";
  const fee = (selfEmployed ? 300 : 250) + dependents * 25 + Math.max(0, w2 - 1) * 10
    + (selfEmployed ? Math.max(0, nec + k + misc - 1) * 10 : 0)
    + interest * 10 + dividends * 10 + retirement * 15 + social * 10 + unemployment * 10 + investments * 35;

  const reasons: string[] = [];
  if (form.service === "business-tax-return") reasons.push("business-return");
  if (form.needsStateReturn === "yes") reasons.push("state-return");
  if (form.llc === "yes" && (form.llcOwner === "no" || form.llcElection === "yes" || form.llcActivity === "no")) reasons.push("llc-review");
  if (form.incomes?.includes("Rental income") || count(form.properties, form.propertiesExact) > 0) reasons.push("rental-income");
  if ((form.otherIncomeTypes?.length ?? 0) > 0 || form.incomes?.includes("Other")) reasons.push("other-income");
  if (form.workTypes?.includes("Other") || form.moreBusinesses === "yes") reasons.push("complex-business");
  return { fee, reasons: [...new Set(reasons)], docs: { w2, nec, k, misc, interest, dividends, retirement, social, unemployment, investments } };
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 64 * 1024) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let form: Intake;
  let policy: { version?: string; language?: string; accepted?: boolean } | undefined;
  try {
    const parsed = await request.json() as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const body = parsed as { form?: Intake; website?: string; policy?: typeof policy };
    policy = body.policy;
    if (body.website) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    if (!body.form || typeof body.form !== "object" || Array.isArray(body.form)) return NextResponse.json({ error: "Invalid intake." }, { status: 400 });
    form = body.form ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const fullName = String(form.fullName ?? "").trim().slice(0, 160);
  const release = policyRelease();
  if (release && (!policy?.accepted || policy.version !== release.version || !["en", "ht", "fr", "es"].includes(policy.language ?? ""))) {
    return NextResponse.json({ error: "Please accept the current policies before continuing." }, { status: 400 });
  }
  const email = String(form.email ?? "").trim().toLowerCase().slice(0, 254);
  const phone = String(form.phone ?? "").trim().slice(0, 40);
  const taxYear = Number(form.taxYear);
  const allowedServices = ["personal-tax-return", "self-employed-freelance", "business-tax-return"];
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !allowedServices.includes(String(form.service)) || ![2023, 2024, 2025].includes(taxYear)) {
    return NextResponse.json({ error: "Please check your name, email, phone, and selected service." }, { status: 400 });
  }
  const incomes = Array.isArray(form.incomes) ? form.incomes : [];
  const allowedIncomes = ["Wages (W-2)", "Self-employment / Freelance", "Interest / Dividends", "Investments / Capital gains", "Retirement / Social Security", "Unemployment", "Rental income", "Other"];
  if (!Array.isArray(form.incomes) || incomes.some((income) => !allowedIncomes.includes(income))
    || !Array.isArray(form.states) || form.states.length > 60
    || !Array.isArray(form.otherIncomeTypes) || !Array.isArray(form.workTypes)) {
    return NextResponse.json({ error: "Invalid tax selections." }, { status: 400 });
  }
  const isSelfEmployed = form.freelance === "yes" || incomes.includes("Self-employment / Freelance") || form.service === "self-employed-freelance";
  if (form.service !== "business-tax-return" && (!Array.isArray(form.states) || form.states.length === 0
    || !form.filingStatus || form.dependents === undefined || !form.freelance || incomes.length === 0)) {
    return NextResponse.json({ error: "Complete the required tax intake fields." }, { status: 400 });
  }
  const countedFields: [string, string][] = [["dependents", "dependentExact"], ["w2", "w2Exact"], ["nec", "necExact"], ["k", "kExact"], ["misc", "miscExact"], ["interest", "interestExact"], ["dividends", "dividendsExact"], ["retirement", "retirementExact"], ["socialSecurity", "socialSecurityExact"], ["unemployment", "unemploymentExact"], ["investments", "investmentsExact"], ["properties", "propertiesExact"]];
  if (countedFields.some(([key, exactKey]) => !validCount(form[key], form[exactKey]))) {
    return NextResponse.json({ error: "Enter valid document and dependent counts." }, { status: 400 });
  }
  const requiresCount = (key: string) => form[key] !== undefined && form[key] !== "";
  if (form.service !== "business-tax-return" && (!requiresCount("dependents")
    || (incomes.includes("Wages (W-2)") && !requiresCount("w2"))
    || (isSelfEmployed && ["nec", "k", "misc"].some((key) => !requiresCount(key)))
    || (incomes.includes("Interest / Dividends") && (!requiresCount("interest") || !requiresCount("dividends")))
    || (incomes.includes("Investments / Capital gains") && !requiresCount("investments"))
    || (incomes.includes("Retirement / Social Security") && (!requiresCount("retirement") || !requiresCount("socialSecurity")))
    || (incomes.includes("Unemployment") && !requiresCount("unemployment")))) {
    return NextResponse.json({ error: "Enter the requested document counts before continuing." }, { status: 400 });
  }
  if (form.pending && typeof form.pending === "object" && Object.values(form.pending).some((item) => item?.waiting === "yes" && (!validCount(item.count, item.exact) || count(item.count, item.exact) < 1))) {
    return NextResponse.json({ error: "Enter the number of outstanding documents you expect." }, { status: 400 });
  }
  if (isSelfEmployed && (!Array.isArray(form.workTypes) || form.workTypes.length === 0
    || (form.workTypes.includes("Other") && !String(form.workOther ?? "").trim()))) {
    return NextResponse.json({ error: "Complete the required work details." }, { status: 400 });
  }
  if (incomes.includes("Other") && (!form.otherIncomeTypes?.length
    || (form.otherIncomeTypes.includes("Other") && !String(form.otherIncome ?? "").trim()))) {
    return NextResponse.json({ error: "Describe the other income before continuing." }, { status: 400 });
  }
  if (form.llc === "yes" && (!form.llcOwner || (form.llcOwner === "yes" && (!form.llcElection || !form.llcActivity)))) {
    return NextResponse.json({ error: "Complete the LLC details before continuing." }, { status: 400 });
  }

  const { fee, reasons } = calculate(form);
  const needsReview = reasons.length > 0;
  let admin: ReturnType<typeof createAdminClient>;
  try { admin = createAdminClient(); } catch {
    return NextResponse.json({ error: "Secure form storage is not configured yet." }, { status: 503 });
  }
  const { data: intake, error } = await admin.from("tax_intakes").insert({
    full_name: fullName,
    email,
    phone,
    sms_consent: form.smsConsent === true,
    service: form.service,
    tax_year: taxYear,
    status: needsReview ? "review_required" : "awaiting_payment",
    estimated_fee_cents: needsReview ? null : fee * 100,
    form_data: form,
  }).select("id").single();
  if (error || !intake) {
    console.error("Tax intake could not be saved.", error?.code);
    return NextResponse.json({ error: "The secure form is not ready yet. Please email Jovany to continue." }, { status: 503 });
  }

  if (release && policy?.language && policy.version) {
    try {
      await recordPolicyAcceptance({ intakeId: intake.id, email, service: String(form.service), language: policy.language, version: policy.version });
    } catch {
      await admin.from("tax_intakes").update({ status: "review_required" }).eq("id", intake.id);
      return NextResponse.json({ error: "Could not record policy acceptance. Please contact Jovany." }, { status: 503 });
    }
  }

  const notifyEmail = process.env.JGE_NOTIFICATION_EMAIL || site.email;
  const notifyPhone = process.env.JGE_NOTIFICATION_PHONE;
  const notice = `New ${needsReview ? "review request" : "tax intake"} from ${fullName}. Intake reference: ${intake.id}. Review it in the JGE admin request dashboard.`;
  if (notifyEmail) {
    try { await sendEmail(notifyEmail, "New JGE tax service request", notice); } catch { /* Keep the saved request available if notifications are temporarily unavailable. */ }
  }
  if (notifyPhone) {
    try { await sendSms(notifyPhone, notice); } catch { /* Keep the saved request available if notifications are temporarily unavailable. */ }
  }

  if (needsReview) {
    try { await sendEmail(email, "JGE received your tax service request", "We received your request. Jovany will review your details and contact you to confirm the service and final fee before payment."); } catch { /* Notification configuration can be added later. */ }
    if (form.smsConsent === true) {
      try { await sendSms(phone, "JGE received your tax service request. Jovany will review it and follow up. Reply STOP to opt out."); } catch { /* Notification configuration can be added later. */ }
    }
    return NextResponse.json({ saved: true, status: "review_required", intakeId: intake.id });
  }

  try {
    const checkout = await createCheckoutSession({ intakeId: intake.id, email, amountDollars: fee, origin: process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin });
    if (checkout) {
      const { error: sessionSaveError } = await admin.from("tax_intakes").update({ stripe_checkout_session_id: checkout.id }).eq("id", intake.id);
      if (sessionSaveError) {
        await admin.from("tax_intakes").update({ status: "review_required" }).eq("id", intake.id);
        return NextResponse.json({ saved: true, status: "review_required", paymentSetupNeeded: true, intakeId: intake.id });
      }
      return NextResponse.json({ saved: true, status: "awaiting_payment", checkoutUrl: checkout.url });
    }
  } catch {
    await admin.from("tax_intakes").update({ status: "review_required" }).eq("id", intake.id);
    return NextResponse.json({ saved: true, status: "review_required", paymentSetupNeeded: true, intakeId: intake.id });
  }
  await admin.from("tax_intakes").update({ status: "review_required" }).eq("id", intake.id);
  return NextResponse.json({ saved: true, status: "review_required", paymentSetupNeeded: true, intakeId: intake.id });
}
