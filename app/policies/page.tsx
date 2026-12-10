import type { Metadata } from "next";
import ContactFooter from "@/components/ContactFooter";
import Navbar from "@/components/Navbar";
import PoliciesDraft from "@/components/PoliciesDraft";

export const metadata: Metadata = {
  title: "Policies Draft | Jovany G. Estinvil",
  robots: { index: false, follow: false },
};

export default function PoliciesPage() {
  return <main><Navbar /><PoliciesDraft /><ContactFooter /></main>;
}
