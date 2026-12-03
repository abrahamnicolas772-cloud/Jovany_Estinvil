import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import ServicesPricing from "@/components/ServicesPricing";
import BusinessDevelopment from "@/components/BusinessDevelopment";
import ContactFooter from "@/components/ContactFooter";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <TrustBar />
      <ServicesPricing />
      <BusinessDevelopment />
      <ContactFooter />
    </main>
  );
}
