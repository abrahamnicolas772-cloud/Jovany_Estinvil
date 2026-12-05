import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import PolicyPage from "@/components/PolicyPage";
import ContactFooter from "@/components/ContactFooter";

export const metadata: Metadata = { title: "Cancellation & Refund Policy | Jovany G. Estinvil", alternates: { canonical: "/policies/cancellation-refund" } };

export default function CancellationRefundPage() {
  return <><Navbar /><PolicyPage policy="cancellation" /><ContactFooter /></>;
}
