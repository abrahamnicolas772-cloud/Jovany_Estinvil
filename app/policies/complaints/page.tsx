import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Customer Complaints", "Learn how to contact JGE and submit a concern about a service, appointment, or purchase.", "/policies/complaints");

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Complaints" ids={["G15"]} /><ContactFooter /></>;
}
