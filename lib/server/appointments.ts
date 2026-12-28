import "server-only";

export const APPOINTMENT_POLICY_VERSION = "2026-12-v1";
export const CONSULTATION_FEE_CENTS = 4999;

export function appointmentCalendarUrl() {
  const raw = process.env.JGE_APPOINTMENT_CALENDAR_URL || process.env.NEXT_PUBLIC_GOOGLE_BOOKING_URL;
  try {
    const url = new URL(raw ?? "");
    return url.protocol === "https:" && ["calendar.google.com", "calendar.app.google"].includes(url.hostname)
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function hasAppointmentBookingConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET &&
    appointmentCalendarUrl(),
  );
}

export type ConsultationRequest = {
  fullName: string;
  email: string;
  phone: string;
  language: "en" | "ht" | "fr" | "es";
  purpose: "general" | "business" | "partnership" | "guidance" | "other";
  otherPurpose: string;
  meetingMethod: "video" | "phone";
  reason: string;
  smsConsent: boolean;
  policyAccepted: boolean;
};

export function validateConsultationRequest(value: unknown): ConsultationRequest | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const text = (key: string) => typeof body[key] === "string" ? body[key].trim() : "";
  const fullName = text("fullName");
  const email = text("email").toLowerCase();
  const phone = text("phone");
  const language = text("language");
  const purpose = text("purpose");
  const meetingMethod = text("meetingMethod");
  const reason = text("reason");
  const otherPurpose = text("otherPurpose");
  if (fullName.length < 2 || fullName.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      !/^\+?[\d\s().-]{7,30}$/.test(phone) || reason.length < 15 || reason.length > 500 ||
      !["en", "ht", "fr", "es"].includes(language) ||
      !["general", "business", "partnership", "guidance", "other"].includes(purpose) ||
      !["video", "phone"].includes(meetingMethod) ||
      (purpose === "other" && (otherPurpose.length < 3 || otherPurpose.length > 180)) ||
      body.policyAccepted !== true || typeof body.smsConsent !== "boolean") return null;
  return {
    fullName, email, phone, language: language as ConsultationRequest["language"],
    purpose: purpose as ConsultationRequest["purpose"], otherPurpose,
    meetingMethod: meetingMethod as ConsultationRequest["meetingMethod"], reason,
    smsConsent: body.smsConsent, policyAccepted: true,
  };
}
