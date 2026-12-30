import { NextResponse } from "next/server";
import { paypalConfig } from "@/lib/server/paypal";

export function GET() {
  const stripeReady = process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_ENABLED === "true" &&
    Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY && process.env.STRIPE_SECRET_KEY);
  const paypalReady = process.env.NEXT_PUBLIC_PAYPAL_CHECKOUT_ENABLED === "true" && Boolean(paypalConfig());

  return NextResponse.json({ stripe: stripeReady, paypal: paypalReady }, {
    headers: { "Cache-Control": "no-store" },
  });
}
