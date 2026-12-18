import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";

export const metadata: Metadata = { title: "Privacy Policy | JGE", alternates: { canonical: "/policies/privacy" } };

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Privacy Policy" ids={["G02", "G06", "G07", "G09", "G10"]} /><ContactFooter /></>;
}