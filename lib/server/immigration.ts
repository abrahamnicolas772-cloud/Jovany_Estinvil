import "server-only";
import { createClient } from "@/lib/supabase/server";

export const immigrationForms = ["I-130", "I-485", "N-400"] as const;
export function immigrationCalendarUrl() {
  try {
    const url = new URL(process.env.JGE_IMMIGRATION_CALENDAR_URL ?? "");
    return url.protocol === "https:" && ["calendar.google.com", "calendar.app.google"].includes(url.hostname) ? url.toString() : null;
  } catch { return null; }
}
export function validForm(value: unknown): value is typeof immigrationForms[number] {
  return typeof value === "string" && (immigrationForms as readonly string[]).includes(value);
}
export async function immigrationIdentity() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
  const client = await createClient();
  const { data } = await client.auth.getClaims();
  const claims = data?.claims;
  return typeof claims?.sub === "string" && typeof claims.email === "string" && claims.email_verified === true
    ? { id: claims.sub, email: claims.email } : null;
}
