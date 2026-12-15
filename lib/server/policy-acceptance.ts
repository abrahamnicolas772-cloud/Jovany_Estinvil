import "server-only";
import { createHash } from "node:crypto";
import topics from "@/lib/policy-topics.json";
import { policyRelease } from "@/lib/server/policy-release";
import { createAdminClient } from "@/lib/server/integrations";

export function policyContentHash() {
  return createHash("sha256").update(JSON.stringify(topics)).digest("hex");
}

export async function recordPolicyAcceptance(input: { intakeId: string; email: string; service: string; language: string; version: string }) {
  const release = policyRelease();
  if (!release || input.version !== release.version || !["en", "ht", "fr", "es"].includes(input.language)) throw new Error("Policy release unavailable.");
  const admin = createAdminClient();
  const hash = policyContentHash();
  const { error: versionError } = await admin.from("policy_versions").insert({
    version: release.version, effective_date: release.effectiveDate, reviewed_by: release.reviewer, content_hash: hash, content: topics,
  });
  if (versionError && versionError.code !== "23505") throw versionError;
  const { data: snapshot, error: snapshotError } = await admin.from("policy_versions").select("content_hash").eq("version", release.version).single();
  if (snapshotError || snapshot?.content_hash !== hash) throw new Error("Policy snapshot mismatch.");
  const { error } = await admin.from("policy_acceptances").insert({
    customer_email: input.email, intake_id: input.intakeId, service_id: input.service,
    policy_version: release.version, language: input.language, evidence: "explicit_checkbox", content_hash: hash,
    text_url: `/policies/archive/${encodeURIComponent(release.version)}/${input.language}#tax`,
  });
  if (error) throw error;
}
