import { Suspense } from "react";
import BookingForm from "@/components/BookingForm";
import Navbar from "@/components/Navbar";
import CalendarBookingLink from "@/components/CalendarBookingLink";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Book a Tax Appointment",
  "Request an online tax or business appointment with Jovany G. Estinvil. Choose a service and provide your contact details.",
  "/book",
);

function BookingFormFallback() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 pb-20 pt-28 sm:px-6 lg:pb-28 lg:pt-36">
      <div className="mx-auto max-w-[1050px] animate-pulse">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto h-3 w-32 rounded-full bg-blue-100" />
          <div className="mx-auto mt-5 h-12 max-w-md rounded-xl bg-slate-200" />
          <div className="mx-auto mt-4 h-4 max-w-xl rounded-full bg-slate-100" />
        </div>
        <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:mt-9 sm:rounded-[1.75rem] sm:p-8">
          <div className="h-14 rounded-xl bg-slate-100" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index}>
                <div className="h-3 w-24 rounded-full bg-slate-200" />
                <div className="mt-2 h-12 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BookPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<BookingFormFallback />}>
        <BookingForm />
      </Suspense>
      <CalendarBookingLink />
    </>
  );
}
