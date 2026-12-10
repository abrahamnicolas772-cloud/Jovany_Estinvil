import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AboutSection from "@/components/AboutSection";
import ContactFooter from "@/components/ContactFooter";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = pageMetadata("About", "About Jovany G. Estinvil, Tax Preparer, Business Consultant, and founder of LIMBIZ™.", "/about");

export default function AboutPage() {
  return (
    <main className="bg-white">
      <Navbar />
      <AboutSection />
      <ContactFooter />
    </main>
  );
}
