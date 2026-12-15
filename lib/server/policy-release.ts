import "server-only";
import { policyVersion } from "@/lib/policy-catalog";

// Publication was authorized by the site owner. A reviewer is recorded only if supplied.
export function policyRelease() {
  return { version: policyVersion, reviewer: process.env.JGE_POLICY_REVIEWED_BY?.trim() || null, effectiveDate: "2026-12-15" };
}
