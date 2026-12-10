import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient as createSessionClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/server/integrations";

const bucket = "tax-documents";
const maxBytes = 10 * 1024 * 1024;
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);

async function getIdentity() {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const id = typeof claims?.sub === "string" ? claims.sub : "";
  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : "";
  return id && email && claims?.email_verified === true ? { id, email } : null;
}

async function getOwnedIntakes(userId: string, email: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.from("tax_intakes").select("id,full_name,email,service,status,estimated_fee_cents,created_at,user_id")
    .eq("email", email).in("status", ["paid", "in_progress", "complete"]).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load client requests.");
  const own = (data ?? []).filter((item) => !item.user_id || item.user_id === userId);
  const unclaimedIds = own.filter((item) => !item.user_id).map((item) => item.id);
  if (unclaimedIds.length) {
    await admin.from("tax_intakes").update({ user_id: userId }).in("id", unclaimedIds).is("user_id", null);
  }
  return { admin, intakes: own.map((item) => ({ ...item, user_id: userId })) };
}

export async function GET() {
  const identity = await getIdentity();
  if (!identity) return NextResponse.json({ error: "Please sign in to open your client portal." }, { status: 401 });
  try {
    const { admin, intakes } = await getOwnedIntakes(identity.id, identity.email);
    const results = await Promise.all(intakes.map(async (intake) => {
      const { data: docs } = await admin.from("tax_documents").select("id,original_name,content_type,size_bytes,created_at,object_path")
        .eq("intake_id", intake.id).eq("user_id", identity.id).order("created_at", { ascending: false });
      const documents = await Promise.all((docs ?? []).map(async (doc) => {
        const { data } = await admin.storage.from(bucket).createSignedUrl(doc.object_path, 60);
        return { id: doc.id, name: doc.original_name, type: doc.content_type, size: doc.size_bytes, createdAt: doc.created_at, url: data?.signedUrl ?? null };
      }));
      return { id: intake.id, service: intake.service, status: intake.status, feeCents: intake.estimated_fee_cents, createdAt: intake.created_at, documents };
    }));
    return NextResponse.json({ intakes: results }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "The client portal is not configured yet." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const identity = await getIdentity();
  if (!identity) return NextResponse.json({ error: "Please sign in before uploading files." }, { status: 401 });
  if (Number(request.headers.get("content-length") ?? 0) > 16 * 1024) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  let body: { action?: unknown; intakeId?: unknown; name?: unknown; type?: unknown; size?: unknown; path?: unknown };
  try {
    const parsed = await request.json() as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    body = parsed as typeof body;
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const intakeId = typeof body.intakeId === "string" ? body.intakeId : "";
  const name = typeof body.name === "string" ? body.name.replaceAll("\\", "_").replaceAll("/", "_").replace(/[\r\n]/g, "_").slice(0, 180) : "";
  const type = typeof body.type === "string" ? body.type : "";
  const size = typeof body.size === "number" ? body.size : 0;
  if (!intakeId) return NextResponse.json({ error: "Choose a paid request." }, { status: 400 });
  if (body.action === "prepare" && (!name || !allowedTypes.has(type) || !Number.isInteger(size) || size < 1 || size > maxBytes)) {
    return NextResponse.json({ error: "Upload a PDF, JPG, or PNG file up to 10 MB." }, { status: 400 });
  }

  try {
    const { admin, intakes } = await getOwnedIntakes(identity.id, identity.email);
    const intake = intakes.find((item) => item.id === intakeId && item.status !== "complete");
    if (!intake) return NextResponse.json({ error: "This paid request is not available in your account." }, { status: 404 });

    if (body.action === "prepare") {
      const extension = type === "application/pdf" ? "pdf" : type === "image/png" ? "png" : "jpg";
      const objectPath = `${identity.id}/${intakeId}/${randomUUID()}.${extension}`;
      const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(objectPath, { upsert: false });
      if (error || !data?.token) return NextResponse.json({ error: "Document storage is not configured yet." }, { status: 503 });
      return NextResponse.json({ path: objectPath, token: data.token });
    }

    if (body.action !== "record" || typeof body.path !== "string" || typeof body.name !== "string" || !allowedTypes.has(type)
      || !Number.isInteger(size) || size < 1 || size > maxBytes || !body.path.startsWith(`${identity.id}/${intakeId}/`)) {
      return NextResponse.json({ error: "Invalid uploaded document." }, { status: 400 });
    }
    const objectPath = body.path;
    const { data: file, error: downloadError } = await admin.storage.from(bucket).download(objectPath);
    if (downloadError || !file || file.size !== size || size > maxBytes) {
      if (file) await admin.storage.from(bucket).remove([objectPath]);
      return NextResponse.json({ error: "Uploaded document size could not be verified." }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const validSignature = type === "application/pdf"
      ? new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-"
      : type === "image/png"
        ? [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)
        : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!validSignature || (file.type && file.type !== type)) {
      await admin.storage.from(bucket).remove([objectPath]);
      return NextResponse.json({ error: "The file contents do not match the selected file type." }, { status: 400 });
    }
    const safeName = name.replaceAll("\\", "_").replaceAll("/", "_").replace(/[\r\n]/g, "_").slice(0, 180);
    const { error: recordError } = await admin.from("tax_documents").insert({
      intake_id: intakeId, user_id: identity.id, object_path: objectPath,
      original_name: safeName, content_type: type, size_bytes: size,
    });
    if (recordError) {
      await admin.storage.from(bucket).remove([objectPath]);
      return NextResponse.json({ error: "The document record could not be saved." }, { status: 503 });
    }
    return NextResponse.json({ uploaded: true });
  } catch {
    return NextResponse.json({ error: "The client portal is not configured yet." }, { status: 503 });
  }
}
