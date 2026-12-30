import { createHmac, timingSafeEqual } from "node:crypto";

export type DigitalBookId = "book-en-ebook" | "book-ht-ebook" | "book-fr-ebook" | "book-es-ebook";
export type DigitalDownload = { id: DigitalBookId; label: string; url: string };

const labels: Record<DigitalBookId, string> = {
  "book-en-ebook": "English eBook",
  "book-ht-ebook": "Haitian Creole eBook",
  "book-fr-ebook": "French eBook",
  "book-es-ebook": "Spanish eBook",
};

const files: Record<DigitalBookId, string> = {
  "book-en-ebook": "jge-28-steps-en.pdf",
  "book-ht-ebook": "jge-28-steps-ht.pdf",
  "book-fr-ebook": "jge-28-steps-fr.pdf",
  "book-es-ebook": "jge-28-steps-es.pdf",
};

export function isDigitalBookId(value: unknown): value is DigitalBookId {
  return typeof value === "string" && Object.hasOwn(files, value);
}

export function digitalBookFile(id: DigitalBookId) { return files[id]; }

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createDigitalDownload(id: DigitalBookId, provider: "stripe" | "paypal", paymentId: string, secret: string): DigitalDownload {
  const payload = Buffer.from(JSON.stringify({ id, provider, paymentId, exp: Date.now() + 24 * 60 * 60 * 1000 })).toString("base64url");
  const token = `${payload}.${signature(payload, secret)}`;
  return { id, label: labels[id], url: `/api/shop/digital-download?token=${encodeURIComponent(token)}` };
}

export function verifyDigitalDownload(token: string, secret: string) {
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) return null;
  const expected = Buffer.from(signature(payload, secret));
  const actual = Buffer.from(supplied);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
    if (!isDigitalBookId(data.id) || (data.provider !== "stripe" && data.provider !== "paypal") || typeof data.paymentId !== "string" || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return { id: data.id, provider: data.provider, paymentId: data.paymentId } as const;
  } catch { return null; }
}

export function digitalBookDownloads(ids: string[], provider: "stripe" | "paypal", paymentId: string, secret: string) {
  return [...new Set(ids)].filter(isDigitalBookId).map((id) => createDigitalDownload(id, provider, paymentId, secret));
}
