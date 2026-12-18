import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";

export const metadata: Metadata = { title: "Complaints | JGE", alternates: { canonical: "/policies/complaints" } };

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Complaints" ids={["G15"]} /><ContactFooter /></>;
}