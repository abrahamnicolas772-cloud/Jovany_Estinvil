import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { policyRelease } from "@/lib/server/policy-release";
import Navbar from "@/components/Navbar";
import PolicyPage from "@/components/PolicyPage";
import ContactFooter from "@/components/ContactFooter";

export const metadata: Metadata = { title: "Privacy Policy | Jovany G. Estinvil", alternates: { canonical: "/policies/privacy" } };

export default function PrivacyPolicyPage() {
  if (policyRelease()) redirect("/policies#G02");
  return <><Navbar /><PolicyPage policy="privacy" /><ContactFooter /></>;
}
