import { Suspense } from "react";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import AdminRequests from "@/components/AdminRequests";
import { isJgeAdmin } from "@/lib/server/admin";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = { ...privatePageMetadata, title: "Tax Requests | JGE" };

export default function AdminRequestsPage() {
  return <><Navbar /><Suspense fallback={<main className="min-h-screen bg-slate-50 px-5 py-32" />}><AdminGate /></Suspense></>;
}

async function AdminGate() {
  if (!await isJgeAdmin()) redirect("/login");
  return <AdminRequests />;
}
