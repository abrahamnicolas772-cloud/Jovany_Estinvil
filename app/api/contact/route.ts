import { NextResponse } from "next/server";
import { site } from "@/lib/content";
import { sendEmail } from "@/lib/server/integrations";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 12 * 1024) return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let body: { name?: unknown; email?: unknown; whatsapp?: unknown; message?: unknown; website?: unknown };
  try {
    const parsed = await request.json() as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return NextResponse.json({ error: "Invalid message." }, { status: 400 });
    body = parsed as typeof body;
  } catch { return NextResponse.json({ error: "Invalid message." }, { status: 400 }); }
  if (body.website) return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 254);
  const whatsapp = String(body.whatsapp ?? "").trim().slice(0, 40);
  const message = String(body.message ?? "").trim().slice(0, 4000);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return NextResponse.json({ error: "Please complete the required fields." }, { status: 400 });
  }
  const recipient = process.env.JGE_NOTIFICATION_EMAIL || site.email;
  try {
    const sent = await sendEmail(recipient, `Website inquiry from ${name}`, `Name: ${name}\nEmail: ${email}\nWhatsApp: ${whatsapp || "Not provided"}\n\n${message}`);
    if (!sent) return NextResponse.json({ error: "Email delivery is not configured yet." }, { status: 503 });
    return NextResponse.json({ sent: true });
  } catch {
    return NextResponse.json({ error: "We could not send your message just now." }, { status: 502 });
  }
}
