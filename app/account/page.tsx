import Navbar from "@/components/Navbar";
import FirebaseAccountPage from "@/components/FirebaseAccountPage";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Client Account | JGE" };

export default function AccountPage() {
  return <><Navbar /><FirebaseAccountPage /></>;
}
