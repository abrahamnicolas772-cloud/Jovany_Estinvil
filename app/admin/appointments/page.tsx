import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import AdminAppointments from "@/components/AdminAppointments";
import { isJgeAdmin } from "@/lib/server/admin";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Consultation Appointments | JGE" };

export default async function AdminAppointmentsPage() {
  if (!await isJgeAdmin()) redirect("/login");
  return <><Navbar /><AdminAppointments /></>;
}
