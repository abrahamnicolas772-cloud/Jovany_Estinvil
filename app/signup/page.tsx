import AccountAccess from "@/components/AccountAccess";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Create a Client Account | JGE" };

export default function SignUpPage() {
  return <AccountAccess mode="signup" />;
}
