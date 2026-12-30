import { NextResponse } from "next/server";
import { digitalBookDownloads } from "@/lib/server/digital-books";
import { sendEmail } from "@/lib/server/integrations";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Secure digital delivery is unavailable. Contact JGE." }, { status: 503 });
  let body: { paymentIntentId?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 }); }
  const id = typeof body.paymentIntentId === "string" && /^pi_[A-Za-z0-9]+$/.test(body.paymentIntentId) ? body.paymentIntentId : "";
  if (!id) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });

  const response = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${secret}` }, cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ error: "Payment could not be verified. Contact JGE before trying again." }, { status: 502 });
  const intent = await response.json() as { status?: string; receipt_email?: string; metadata?: { order_type?: string; book_ids?: string; customer_email?: string; customer_name?: string } };
  if (intent.status !== "succeeded" || intent.metadata?.order_type !== "jge_book" || typeof intent.metadata.book_ids !== "string") {
    return NextResponse.json({ error: "Payment is not complete. No download is available yet." }, { status: 409 });
  }
  const downloads = digitalBookDownloads(intent.metadata.book_ids.split(","), "stripe", id, secret);
  const email = intent.receipt_email || intent.metadata.customer_email || "";
  let emailSent = false;
  if (email && downloads.length) {
    const origin = new URL(request.url).origin;
    const links = downloads.map(download => ({ ...download, absoluteUrl: new URL(download.url, origin).toString() }));
    const greeting = intent.metadata.customer_name ? `Hi ${intent.metadata.customer_name},` : "Hello,";
    const text = `${greeting}\n\nThank you for your JGE book order. Your secure download link${links.length > 1 ? "s are" : " is"} ready. Save your book within 24 hours.\n\n${links.map(download => `${download.label}: ${download.absoluteUrl}`).join("\n\n")}\n\nJovany G. Estinvil | JGE · LIMBIZ™`;
    const linkMarkup = links.map(download => `<p style="margin:12px 0"><a href="${escapeHtml(download.absoluteUrl)}" style="display:inline-block;border-radius:8px;background:#101b35;color:#fff;padding:13px 18px;text-decoration:none;font-weight:700">Download ${escapeHtml(download.label)}</a></p>`).join("");
    const html = `<div style="margin:0;background:#f4f6fa;padding:32px 12px;font-family:Arial,sans-serif;color:#101b35"><div style="max-width:560px;margin:auto;overflow:hidden;border:1px solid #dbe2ee;border-radius:18px;background:#fff"><div style="background:#101b35;padding:20px 26px;color:#fff;font-size:18px;font-weight:800;letter-spacing:1px">JGE <span style="color:#ffd166">|</span> LIMBIZ™</div><div style="padding:28px"><img src="${origin}/books/28-steps-business-en.png" width="112" alt="28 Essential Steps book cover" style="display:block;width:112px;height:auto;margin:0 auto 20px;border-left:4px solid #ffd166;box-shadow:0 8px 20px #101b3526"><p style="margin:0 0 8px;color:#145dff;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Your eBook is ready</p><h1 style="margin:0 0 12px;font-size:24px;line-height:1.25">${escapeHtml(greeting)}</h1><p style="margin:0;color:#516078;font-size:15px;line-height:1.65">Thank you for your order. Use the secure button below to download your book. The links expire in 24 hours.</p><div style="margin:22px 0">${linkMarkup}</div><p style="margin:22px 0 0;color:#64748b;font-size:12px;line-height:1.6">If you need help, reply to this email or contact us at <a href="https://www.speakwithjovany.com/contact" style="color:#145dff">speakwithjovany.com/contact</a>.</p></div><div style="border-top:1px solid #e9edf3;padding:16px 26px;color:#718096;font-size:11px">Jovany G. Estinvil · Tax Preparer &amp; Business Consultant</div></div></div>`;
    try { emailSent = await sendEmail(email, "Your JGE 2026 eBook is ready", text, html); } catch { emailSent = false; }
  }
  return NextResponse.json({ downloads, emailSent });
}
