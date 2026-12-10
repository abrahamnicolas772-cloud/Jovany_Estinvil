import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function isJgeAdmin() {
  const expectedEmail = process.env.JGE_ADMIN_EMAIL?.trim().toLowerCase();
  if (!expectedEmail) return false;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email.toLowerCase() : "";
  return Boolean(data?.claims?.email_verified === true && email && email === expectedEmail);
}
