import type { Metadata } from "next";
import ContactFooter from "@/components/ContactFooter";
import ImmigrationServices from "@/components/ImmigrationServices";
import Navbar from "@/components/Navbar";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata("Immigration Services — Preview", "Immigration form support is in review and is not available for booking or payment.", "/immigration-services"),
  robots: { index: false, follow: false },
};

export default function ImmigrationServicesPage() {
  return <main><Navbar /><ImmigrationServices /><ContactFooter /></main>;
}
