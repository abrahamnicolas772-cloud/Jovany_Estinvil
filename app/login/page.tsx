import AccountAccess from "@/components/AccountAccess";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Client Login | JGE" };

export default function LoginPage() {
  return <AccountAccess mode="login" />;
}
