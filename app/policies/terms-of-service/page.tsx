import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";

export const metadata: Metadata = { title: "Terms of Service | JGE", alternates: { canonical: "/policies/terms-of-service" } };

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Terms of Service" ids={["G01", "G04", "G08", "G11", "G14", "G16"]} /><ContactFooter /></>;
}