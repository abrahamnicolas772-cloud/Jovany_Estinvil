import BusinessDevelopment from "@/components/BusinessDevelopment";
import ContactFooter from "@/components/ContactFooter";
import Navbar from "@/components/Navbar";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Business Development",
  "Explore business formation, credit, funding, and tax support through LIMBIZ™ and Jovany G. Estinvil.",
  "/business-development",
);

export default function BusinessDevelopmentPage() {
  return (
    <main>
      <Navbar />
      <BusinessDevelopment />
      <ContactFooter />
    </main>
  );
}
