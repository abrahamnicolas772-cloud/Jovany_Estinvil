"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FileText, LockKeyhole, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ClientIntake = {
  id: string;
  service: string;
  status: string;
  feeCents: number | null;
  createdAt: string;
  documents: { id: string; name: string; size: number; url: string | null; createdAt: string }[];
};

export default function ClientDocuments() {
  const [intakes, setIntakes] = useState<ClientIntake[]>([]);
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/portal/documents", { cache: "no-store" });
      const result = await response.json() as { intakes?: ClientIntake[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not load your documents.");
      setIntakes(result.intakes ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load your documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const upload = async (event: FormEvent<HTMLFormElement>, intakeId: string) => {
    event.preventDefault();
    const file = files[intakeId];
    if (!file) { setMessage("Choose a PDF, JPG, or PNG document first."); return; }
    setBusy(intakeId);
    setMessage("");
    try {
      const prepareResponse = await fetch("/api/portal/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "prepare", intakeId, name: file.name, type: file.type, size: file.size }),
      });
      const prepared = await prepareResponse.json() as { path?: string; token?: string; error?: string };
      if (!prepareResponse.ok || !prepared.path || !prepared.token) throw new Error(prepared.error || "Upload could not be prepared.");

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage.from("tax-documents").uploadToSignedUrl(prepared.path, prepared.token, file, { contentType: file.type });
      if (uploadError) throw new Error("Document upload failed. Please try again.");

      const response = await fetch("/api/portal/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "record", intakeId, path: prepared.path, name: file.name, type: file.type, size: file.size }),
      });
      const result = await response.json() as { uploaded?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Upload could not be verified.");
      setFiles((current) => ({ ...current, [intakeId]: undefined }));
      setMessage("Document uploaded securely.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="mt-8 border-t border-slate-100 pt-7">
      <div className="flex items-center gap-2 text-sm font-bold text-[#101B35]"><LockKeyhole size={16} className="text-[#145DFF]" /> Secure tax document portal</div>
      <p className="mt-2 text-sm leading-6 text-slate-600">Upload PDFs or clear photos (JPG/PNG), up to 10 MB each. Documents are private to your account.</p>
      {message && <p role="status" className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-sm text-[#101B35]">{message}</p>}
      {loading ? <p className="mt-4 text-sm text-slate-500">Loading your requests…</p> : intakes.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">Paid tax requests linked to this email will appear here. Do not email tax documents or enter Social Security or bank numbers on the public form.</p>
      ) : <div className="mt-4 space-y-4">{intakes.map((intake) => (
        <article key={intake.id} className="rounded-2xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#101B35]">{intake.service.replaceAll("-", " ")}</h3>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-[#145DFF]">{intake.status.replaceAll("_", " ")}</span>
          </div>
          {intake.documents.length > 0 && <ul className="mt-3 space-y-2">{intake.documents.map((document) => (
            <li key={document.id} className="flex items-center gap-2 text-sm text-slate-600"><FileText size={15} />{document.url ? <a className="underline underline-offset-2" href={document.url} target="_blank" rel="noreferrer">{document.name}</a> : document.name}</li>
          ))}</ul>}
          <form onSubmit={(event) => void upload(event, intake.id)} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => setFiles((current) => ({ ...current, [intake.id]: event.target.files?.[0] }))} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#101B35]" />
            <button disabled={busy === intake.id} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 text-sm font-bold text-white transition hover:bg-[#145DFF] disabled:opacity-60"><Upload size={15} />{busy === intake.id ? "Uploading…" : "Upload document"}</button>
          </form>
        </article>
      ))}</div>}
    </section>
  );
}
