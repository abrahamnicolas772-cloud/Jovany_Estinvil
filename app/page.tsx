import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import ServicesPricing from "@/components/ServicesPricing";
import BusinessDevelopment from "@/components/BusinessDevelopment";
import Testimonials from "@/components/Testimonials";
import ContactFooter from "@/components/ContactFooter";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Tax Preparation, Business & Immigration Forms",
  "Explore tax preparation, business development, and immigration form support from Jovany G. Estinvil.",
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
      <Testimonials />
      <ContactFooter />
    </main>
  );
}
