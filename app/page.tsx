import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import ServicesPricing from "@/components/ServicesPricing";
import BusinessDevelopment from "@/components/BusinessDevelopment";
import AboutSection from "@/components/AboutSection";
import Testimonials from "@/components/Testimonials";
import ContactFooter from "@/components/ContactFooter";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Tax Preparation & Business Services",
  "Prepare individual, freelance, or business tax returns with professional support from Jovany G. Estinvil. Explore services and book online.",
  "/",
);

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <TrustBar />
      <ServicesPricing />
      <BusinessDevelopment />
      <AboutSection heading="h2" />
      <Testimonials />
      <ContactFooter />
    </main>
  );
}
