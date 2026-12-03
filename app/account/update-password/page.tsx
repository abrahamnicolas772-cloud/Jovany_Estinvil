import PasswordUpdate from "@/components/PasswordUpdate";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Update Password | JGE" };

export default function UpdatePasswordPage() {
  return <PasswordUpdate />;
}
