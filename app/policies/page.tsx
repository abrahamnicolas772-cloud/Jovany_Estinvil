import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PoliciesCatalog from "@/components/PoliciesCatalog";
import topics from "@/lib/policy-topics.json";
import type { PolicyTopics } from "@/lib/policy-catalog";

export const metadata: Metadata = { title: "Policies | JGE", alternates: { canonical: "/policies" }, robots: { index: true, follow: true } };

export default function PoliciesPage() {
  return <><Navbar /><PoliciesCatalog topics={topics as PolicyTopics} /><ContactFooter /></>;
}
