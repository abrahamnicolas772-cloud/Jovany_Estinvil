import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Cancellation & Refund Policy", "Review JGE cancellation, appointment changes, consultation credits, and refund terms.", "/policies/cancellation-refund");

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Cancellation & Refund Policy" ids={["G03", "G05"]} /><ContactFooter /></>;
}
