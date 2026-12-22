import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import { CartContents } from "@/components/ShopCart";
import ShopHeading from "@/components/ShopHeading";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata("Your cart", "Browse JGE services.", "/cart");
export default function Page() {
  return <><Navbar /><main className="min-h-screen bg-[#F7F9FC] px-5 pb-20 pt-32 sm:px-8"><div className="mx-auto max-w-6xl"><ShopHeading title="Your cart" /> <CartContents /></div></main><ContactFooter /></>;
}
