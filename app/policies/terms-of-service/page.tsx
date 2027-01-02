import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Terms of Service", "Review the terms governing JGE website access, bookings, purchases, and services.", "/policies/terms-of-service");

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Terms of Service" ids={["G01", "G04", "G08", "G11", "G14", "G16"]} /><ContactFooter /></>;
}
