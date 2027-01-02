import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PoliciesCatalog from "@/components/PoliciesCatalog";
import topics from "@/lib/policy-topics.json";
import type { PolicyTopics } from "@/lib/policy-catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Policies", "Read JGE privacy, terms of service, cancellation and refund, complaint, and customer policies.", "/policies");

export default function PoliciesPage() {
  return <><Navbar /><PoliciesCatalog topics={topics as PolicyTopics} /><ContactFooter /></>;
}
