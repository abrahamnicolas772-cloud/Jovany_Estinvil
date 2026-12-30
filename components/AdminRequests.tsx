"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw } from "lucide-react";

type Intake = {
  id: string; full_name: string; email: string; phone: string; service: string; status: string;
  estimated_fee_cents: number | null; created_at: string; form_data: Record<string, unknown>;
};

export default function AdminRequests() {
  const [items, setItems] = useState<Intake[]>([]);
  const [fees, setFees] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [checkoutLink, setCheckoutLink] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/intakes", { cache: "no-store" });
      const result = await response.json() as { intakes?: Intake[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not load requests.");
      setItems(result.intakes ?? []);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load requests."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const update = async (intakeId: string, action: string) => {
    setBusy(intakeId);
    setMessage("");
    try {
      const response = await fetch("/api/admin/intakes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intakeId, action, finalFeeDollars: Number(fees[intakeId]) }),
      });
      const result = await response.json() as { error?: string; checkoutUrl?: string; emailSent?: boolean };
      if (!response.ok) throw new Error(result.error || "Could not update request.");
      setCheckoutLink(result.checkoutUrl ?? "");
      setMessage(action === "approve" ? result.emailSent ? "Final fee saved and checkout link emailed to the client." : "Final fee saved. Email delivery is not configured, so copy and send the checkout link below." : "Request status updated.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update request."); }
    finally { setBusy(""); }
  };

  return (
    <main className="min-h-screen bg-[#F6F6F8] px-4 pb-16 pt-28 sm:px-7 sm:pt-32">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#145DFF]">JGE staff access</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#101B35]">Tax service requests</h1></div>
          <button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold text-[#101B35]"><RefreshCw size={15} />Refresh</button>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Review each request before approving a final fee. Sensitive client details are visible only to the configured admin account.</p>
        {message && <p role="status" className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-[#101B35]">{message}</p>}
        {checkoutLink && <p className="mt-2 break-all rounded-xl bg-white p-3 text-sm"><a className="font-bold text-[#145DFF] underline" href={checkoutLink} target="_blank" rel="noreferrer">Open checkout link</a><span className="ml-2 text-slate-500">{checkoutLink}</span></p>}
        {loading ? <p className="mt-8 text-sm text-slate-500">Loading requests…</p> : items.length === 0 ? <p className="mt-8 rounded-2xl bg-white p-6 text-sm text-slate-600">No open tax requests.</p> : (
          <div className="mt-7 space-y-5">{items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-extrabold capitalize text-[#101B35]">{item.service.replaceAll("-", " ")}</h2><p className="mt-1 text-sm text-slate-600">{item.full_name} · <a className="underline" href={`mailto:${item.email}`}>{item.email}</a> · <a className="underline" href={`tel:${item.phone}`}>{item.phone}</a></p></div>
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold capitalize text-slate-700">{item.status.replaceAll("_", " ")}</span>
              </div>
              <details className="mt-5 rounded-xl bg-slate-50 p-4"><summary className="cursor-pointer text-sm font-bold text-[#101B35]">Review intake details</summary><pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">{JSON.stringify(item.form_data, null, 2)}</pre></details>
              {item.status === "review_required" ? <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <label className="flex-1 text-xs font-bold text-slate-600">Confirmed whole-dollar fee
                  <input type="number" min="1" max="10000" step="1" inputMode="numeric" value={fees[item.id] ?? ""} onChange={(event) => setFees((current) => ({ ...current, [item.id]: event.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#101B35]" />
                </label>
                <button disabled={busy === item.id} onClick={() => void update(item.id, "approve")} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101B35] px-5 text-sm font-bold text-white hover:bg-[#145DFF] disabled:opacity-60"><Check size={15} />Approve & send payment link</button>
              </div> : item.status === "paid" || item.status === "in_progress" ? <div className="mt-5 flex flex-wrap gap-3">
                {item.status === "paid" && <button disabled={busy === item.id} onClick={() => void update(item.id, "in_progress")} className="min-h-10 rounded-full border border-slate-200 px-4 text-sm font-bold text-[#101B35] disabled:opacity-60">Mark in progress</button>}
                <button disabled={busy === item.id} onClick={() => void update(item.id, "complete")} className="min-h-10 rounded-full border border-slate-200 px-4 text-sm font-bold text-[#101B35] disabled:opacity-60">Mark complete</button>
              </div> : null}
            </article>
          ))}</div>
        )}
      </div>
    </main>
  );
}
