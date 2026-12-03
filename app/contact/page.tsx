import ContactFooter from "@/components/ContactFooter";
import Navbar from "@/components/Navbar";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact & Tax Consultation",
  "Contact Jovany G. Estinvil with questions about tax preparation or business consulting, or book an appointment online.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main>
      <Navbar />
      <ContactFooter />
    </main>
  );
}
