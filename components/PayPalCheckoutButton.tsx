"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import type { DigitalDownload } from "@/lib/server/digital-books";

type OrderDetails = { ids: string[]; name: string; email: string; address: string; city: string; state: string; postalCode: string };
type ButtonInstance = { render: (target: HTMLElement) => Promise<void>; close?: () => Promise<void> };
type ButtonData = { orderID: string };
type PayPalSdk = { Buttons: (options: {
  createOrder: () => Promise<string>;
  onApprove: (data: ButtonData) => Promise<void>;
  onError: (error: unknown) => void;
}) => ButtonInstance };

declare global {
  interface Window { paypal?: PayPalSdk }
}

export default function PayPalCheckoutButton({ clientId, order, setBusy, setNotice, onSuccess }: {
  clientId: string;
  order: OrderDetails;
  setBusy: (value: boolean) => void;
  setNotice: (value: string) => void;
  onSuccess: (downloads?: DigitalDownload[], deliveryMessage?: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const orderRef = useRef(order);
  const callbacksRef = useRef({ setBusy, setNotice, onSuccess });
  const [sdkReady, setSdkReady] = useState(false);
  orderRef.current = order;
  callbacksRef.current = { setBusy, setNotice, onSuccess };

  useEffect(() => {
    if (!sdkReady || !window.paypal || !container.current) return;
    const target = container.current;
    target.replaceChildren();
    let disposed = false;
    const buttons = window.paypal.Buttons({
      createOrder: async () => {
        callbacksRef.current.setNotice("");
        callbacksRef.current.setBusy(true);
        try {
          const response = await fetch("/api/shop/paypal/create-order", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(orderRef.current),
          });
          const result = await response.json();
          if (!response.ok || typeof result.orderId !== "string") throw new Error(result.error || "PayPal could not create the order.");
          return result.orderId;
        } catch (error) {
          callbacksRef.current.setNotice(error instanceof Error ? error.message : "PayPal could not create the order.");
          throw error;
        } finally { callbacksRef.current.setBusy(false); }
      },
      onApprove: async (data) => {
        callbacksRef.current.setBusy(true);
        callbacksRef.current.setNotice("");
        try {
          const response = await fetch("/api/shop/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderID, order: orderRef.current }),
          });
          const result = await response.json();
          if (!response.ok || result.completed !== true) throw new Error(result.error || "PayPal could not confirm the payment.");
          callbacksRef.current.onSuccess(Array.isArray(result.downloads) ? result.downloads : []);
        } catch (error) {
          callbacksRef.current.setNotice(error instanceof Error ? error.message : "PayPal could not confirm the payment.");
        } finally { callbacksRef.current.setBusy(false); }
      },
      onError: (error) => {
        callbacksRef.current.setBusy(false);
        callbacksRef.current.setNotice(error instanceof Error ? error.message : "PayPal could not complete the payment. Please try again.");
      },
    });
    void buttons.render(target).catch(() => {
      if (!disposed) callbacksRef.current.setNotice("PayPal is unavailable right now. Please try again or contact us.");
    });
    return () => {
      disposed = true;
      void buttons.close?.().catch(() => undefined);
    };
  }, [sdkReady]);

  return <>
    <Script
      src={`https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture`}
      strategy="afterInteractive"
      onLoad={() => setSdkReady(true)}
      onError={() => setNotice("PayPal could not load. Please try again or contact us.")}
    />
    <div ref={container} className="min-h-11" aria-label="Pay with PayPal" />
  </>;
}
