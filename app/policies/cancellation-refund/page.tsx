import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";

export const metadata: Metadata = { title: "Cancellation & Refund Policy | JGE", alternates: { canonical: "/policies/cancellation-refund" } };

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Cancellation & Refund Policy" ids={["G03", "G05"]} /><ContactFooter /></>;
}