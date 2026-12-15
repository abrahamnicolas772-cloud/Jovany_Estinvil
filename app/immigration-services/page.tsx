import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import ImmigrationPreview from "@/components/ImmigrationPreview";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Immigration Services Preview | JGE" };

export default function ImmigrationPage() {
  return <><Navbar /><ImmigrationPreview /><ContactFooter /></>;
}
