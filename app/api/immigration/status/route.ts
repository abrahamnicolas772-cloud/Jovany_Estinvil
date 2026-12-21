import { NextResponse } from "next/server";
import { immigrationIdentity, immigrationCalendarUrl } from "@/lib/server/immigration";
import { createAdminClient } from "@/lib/server/integrations";

export async function GET() {
  const user = await immigrationIdentity();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  try {
    const { data, error } = await createAdminClient().from("immigration_requests").select("id,form_id,path,status,created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20);
    if (error) throw error;
    const fee = Number(process.env.JGE_IMMIGRATION_FEE_CENTS);
    return NextResponse.json({ requests: data, feeCents: Number.isSafeInteger(fee) && fee > 0 ? fee : null,
      calendarUrl: data?.some((item) => item.status === "paid") ? immigrationCalendarUrl() : null },
      { headers: { "Cache-Control": "private, no-store" } });
  } catch { return NextResponse.json({ error: "Service unavailable." }, { status: 503 }); }
}
