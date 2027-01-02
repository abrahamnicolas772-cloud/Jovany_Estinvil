import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PolicyTopicsPage from "@/components/PolicyTopicsPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Privacy Policy", "Learn how JGE handles personal information, account data, communications, and customer privacy.", "/policies/privacy");

export default function Page() {
  return <><Navbar /><PolicyTopicsPage title="Privacy Policy" ids={["G02", "G06", "G07", "G09", "G10"]} /><ContactFooter /></>;
}
