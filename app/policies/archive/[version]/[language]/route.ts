import { createAdminClient } from "@/lib/server/integrations";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

export async function GET(_request: Request, { params }: { params: Promise<{ version: string; language: string }> }) {
  const { version, language } = await params;
  if (!/^[\w.-]{1,80}$/.test(version) || !["en", "ht", "fr", "es"].includes(language)) return new Response("Not found", { status: 404 });
  try {
    const { data, error } = await createAdminClient().from("policy_versions").select("content,effective_date").eq("version", version).maybeSingle();
    const topics = data?.content?.[language] as { id: string; title: string; body: string }[] | undefined;
    if (error || !data || !Array.isArray(topics)) return new Response("Not found", { status: 404 });
    const content = topics.map((topic) => `<section id="${escapeHtml(topic.id)}"><h2>${escapeHtml(topic.id)} · ${escapeHtml(topic.title)}</h2><p>${escapeHtml(topic.body)}</p></section>`).join("");
    return new Response(`<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>JGE Policies ${escapeHtml(version)}</title><style>body{font:16px/1.6 system-ui;max-width:850px;margin:3rem auto;padding:0 1rem;color:#101b35}section{border-top:1px solid #ddd;padding:1rem 0}</style></head><body><h1>JGE Policies · ${escapeHtml(version)}</h1><p>${escapeHtml(data.effective_date)}</p>${content}</body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
