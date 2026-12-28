"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Check, CircleDollarSign, LoaderCircle, RefreshCw } from "lucide-react";

type Appointment = {
  id: string; full_name: string; email: string; phone: string; language: string; purpose: string; meeting_method: string;
  payment_status: string; status: string; amount_cents: number; paid_at: string | null; scheduled_start: string | null;
  reschedule_count: number; credit_issued_at: string | null; credit_expires_at: string | null; credit_redeemed_at: string | null;
  reschedule_window_opened_at: string | null; admin_note: string | null;
  created_at: string;
};

function easternLocalToIso(value: string) {
  const [date, time] = value.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const desired = Date.UTC(year, month - 1, day, hour, minute);
  let guess = desired;
  const formatter = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(guess)).map((part) => [part.type, part.value]));
    const observed = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute));
    guess += desired - observed;
  }
  return new Date(guess).toISOString();
}

export default function AdminAppointments() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [times, setTimes] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/appointments", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load appointments.");
      setItems(data.appointments ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load appointments."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function act(item: Appointment, action: string) {
    const needsDate = action === "schedule" || action === "reschedule";
    const localTime = times[item.id];
    if (needsDate && !localTime) { setError("Choose an appointment time first."); return; }
    if (action === "mark-refunded" && !window.confirm("Issue a full $49.99 PayPal refund and mark this booking canceled?")) return;
    setBusy(`${item.id}:${action}`); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/admin/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, action, scheduledStart: needsDate ? easternLocalToIso(localTime) : undefined, note: notes[item.id] }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update appointment.");
      setSuccess("Appointment updated."); await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update appointment."); }
    finally { setBusy(""); }
  }

  const button = (item: Appointment, action: string, label: string, disabled = false) => <button type="button" onClick={() => void act(item, action)} disabled={disabled || Boolean(busy)} className="rounded-full bg-[#101B35] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#145DFF] disabled:cursor-not-allowed disabled:opacity-40">{busy === `${item.id}:${action}` ? "Saving…" : label}</button>;

  return <main className="min-h-screen bg-[#F5F7FB] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-[.18em] text-[#145DFF]">ADMINISTRATION</p><h1 className="mt-2 text-3xl font-extrabold text-[#101B35]">Consultation appointments</h1><p className="mt-2 text-sm text-slate-600">Payments, scheduling, one reschedule, refunds, and service credits.</p></div><button type="button" onClick={() => void refresh()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold text-[#101B35] hover:border-[#145DFF]"><RefreshCw size={15} />Refresh</button></div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
      {success && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{success}</p>}
      {loading ? <p className="mt-8 flex items-center gap-2 text-sm text-slate-500"><LoaderCircle size={16} className="animate-spin" />Loading appointments…</p> : !items.length ? <p className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">No consultation appointments yet.</p> : <div className="mt-6 space-y-4">{items.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-extrabold text-[#101B35]">{item.full_name}</h2><p className="mt-1 text-sm text-slate-600">{item.email} · {item.phone}</p><p className="mt-1 text-xs text-slate-500">{item.purpose} · {item.meeting_method} · {item.language.toUpperCase()}</p></div><div className="text-right"><p className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#145DFF]"><CircleDollarSign size={14} />${(item.amount_cents / 100).toFixed(2)} · {item.payment_status}</p><p className="mt-2 text-xs font-semibold text-slate-600">{item.status.replaceAll("_", " ")}</p></div></div>
        {item.scheduled_start && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600"><CalendarClock size={14} />{new Date(item.scheduled_start).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" })} ET</p>}
        <p className="mt-2 text-[11px] text-slate-500">Reschedules used: {item.reschedule_count}/1 {item.credit_issued_at ? `· Credit expires ${new Date(item.credit_expires_at || "").toLocaleDateString("en-US", { timeZone: "America/New_York" })}${item.credit_redeemed_at ? " · Redeemed" : ""}` : ""}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)]"><label className="text-[11px] font-bold text-slate-500">Appointment time · Eastern Time<input type="datetime-local" value={times[item.id] || ""} onChange={(e) => setTimes((old) => ({ ...old, [item.id]: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-[#101B35]" /></label><label className="text-[11px] font-bold text-slate-500">Admin note / exception reason<input value={notes[item.id] || ""} onChange={(e) => setNotes((old) => ({ ...old, [item.id]: e.target.value }))} maxLength={500} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-[#101B35]" placeholder="Required for no-availability extension" /></label></div>
        <div className="mt-3 flex flex-wrap gap-2">{item.status === "paid_waiting_scheduling" && button(item, "schedule", "Confirm scheduled time")}{item.status === "cancelled" && String(item.admin_note || "").toLowerCase().includes("provider cancellation") && button(item, "schedule", "Schedule replacement")}{["scheduled", "no_show"].includes(item.status) && item.reschedule_count === 0 && button(item, "reschedule", "Record one reschedule")}{item.status === "cancelled" && Boolean(item.reschedule_window_opened_at) && item.reschedule_count === 0 && button(item, "reschedule", "Record one reschedule")}{item.status === "scheduled" && button(item, "complete", "Mark completed")}{item.status === "scheduled" && button(item, "no-show", "Mark missed")}{item.status === "scheduled" && button(item, "customer-cancel", "Record client cancellation")}{item.status === "completed" && !item.credit_issued_at && button(item, "issue-credit", "Issue $49.99 credit")}{Boolean(item.credit_issued_at && !item.credit_redeemed_at && item.credit_expires_at && new Date(item.credit_expires_at) > new Date()) && button(item, "redeem-credit", "Mark credit redeemed")}{item.payment_status === "paid" && item.status !== "completed" && button(item, "provider-cancel", "Provider canceled")}{item.payment_status === "paid" && button(item, "mark-refunded", "Issue full PayPal refund")}</div>
      </article>)}</div>}
    </div>
  </main>;
}
