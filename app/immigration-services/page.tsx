import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import ImmigrationServices from "@/components/ImmigrationServices";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Immigration Services", "Administrative immigration form preparation services with Jovany G. Estinvil.", "/immigration-services");

export default function ImmigrationPage() {
  return <><Navbar /><ImmigrationServices /><ContactFooter /></>;
}
