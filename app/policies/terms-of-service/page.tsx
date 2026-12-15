import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { policyRelease } from "@/lib/server/policy-release";
import Navbar from "@/components/Navbar";
import PolicyPage from "@/components/PolicyPage";
import ContactFooter from "@/components/ContactFooter";

export const metadata: Metadata = { title: "Terms of Service | Jovany G. Estinvil", alternates: { canonical: "/policies/terms-of-service" } };

export default function TermsOfServicePage() {
  if (policyRelease()) redirect("/policies#G01");
  return <><Navbar /><PolicyPage policy="terms" /><ContactFooter /></>;
}
