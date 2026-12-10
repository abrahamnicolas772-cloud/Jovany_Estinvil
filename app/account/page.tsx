import { Suspense } from "react";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import { privatePageMetadata } from "@/lib/seo";
import ClientDocuments from "@/components/ClientDocuments";

export const metadata = { ...privatePageMetadata, title: "Client Account | JGE" };

function AccountFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F6F8] px-4 py-24">
      <div className="h-56 w-full max-w-lg animate-pulse rounded-[1.75rem] bg-white shadow-[0_24px_70px_rgba(16,27,53,0.08)]" />
    </main>
  );
}

export default function AccountPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<AccountFallback />}>
        <AccountDetails />
      </Suspense>
    </>
  );
}

async function AccountDetails() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  if (!email) redirect("/login");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F6F8] px-4 py-24">
      <section className="w-full max-w-lg rounded-[1.75rem] bg-white p-8 shadow-[0_24px_70px_rgba(16,27,53,0.08)] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#145DFF]">JGE Client Portal</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-[#101B35]">Your account</h1>
        <p className="mt-3 text-sm text-slate-600">Signed in as <strong className="break-all text-[#101B35]">{email}</strong></p>
        <p className="mt-6 text-sm leading-6 text-slate-600">Your secure sign-in is active. Contact Jovany if you need help with a service or appointment.</p>
        <ClientDocuments />
        <form action={signOut} className="mt-8">
          <button className="min-h-12 rounded-full bg-[#101B35] px-6 text-sm font-semibold text-white transition hover:bg-[#145DFF]">Sign out</button>
        </form>
      </section>
    </main>
  );
}
