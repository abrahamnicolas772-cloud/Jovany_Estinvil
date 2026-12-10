import ContactFooter from "@/components/ContactFooter";
import Navbar from "@/components/Navbar";
import ServicesPricing from "@/components/ServicesPricing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Tax Preparation", "Explore personal, self-employed, and business tax preparation services. Request a quote from Jovany G. Estinvil.", "/tax-preparation");

export default function TaxPreparationPage() {
  return <main><Navbar /><ServicesPricing /><ContactFooter /></main>;
}
