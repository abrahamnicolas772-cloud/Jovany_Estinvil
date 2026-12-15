import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PoliciesCatalog from "@/components/PoliciesCatalog";
import { policyRelease } from "@/lib/server/policy-release";
import topics from "@/lib/policy-topics.json";
import type { PolicyTopics } from "@/lib/policy-catalog";

export const metadata: Metadata = { title: "Policies | JGE", alternates: { canonical: "/policies" }, robots: { index: true, follow: true } };

export default function PoliciesPage() {
  const release = policyRelease();
  return <><Navbar /><PoliciesCatalog preview={!release.reviewer} version={release.version} topics={topics as PolicyTopics} /><ContactFooter /></>;
}
