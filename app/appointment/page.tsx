import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import ConsultationBooking from "@/components/ConsultationBooking";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Book a Consultation",
  "Book a private 30-minute consultation with Jovany G. Estinvil. Review the appointment and cancellation policy before secure payment.",
  "/appointment",
);

export default function AppointmentPage() {
  return <><Navbar /><ConsultationBooking /><ContactFooter /></>;
}
