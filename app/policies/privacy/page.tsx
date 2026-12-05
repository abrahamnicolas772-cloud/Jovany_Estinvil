import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import PolicyPage from "@/components/PolicyPage";
import ContactFooter from "@/components/ContactFooter";

export const metadata: Metadata = { title: "Privacy Policy | Jovany G. Estinvil", alternates: { canonical: "/policies/privacy" } };

export default function PrivacyPolicyPage() {
  return <><Navbar /><PolicyPage policy="privacy" /><ContactFooter /></>;
}
