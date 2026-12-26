import { CheckoutReview } from "@/components/ShopCart";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Checkout", "Review your JGE book order and continue to secure payment.", "/checkout");

export default function CheckoutPage() {
  return <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-8" style={{ backgroundImage: "linear-gradient(rgba(16,27,53,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(16,27,53,.045) 1px, transparent 1px)", backgroundSize: "28px 28px" }}><div className="flex w-full max-w-[1040px] items-center justify-center"><CheckoutReview /></div></main>;
}
