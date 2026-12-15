"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

const forms = [
  { id: "I-130", title: "Petition for Alien Relative" },
  { id: "I-485", title: "Application to Register Permanent Residence or Adjust Status" },
  { id: "N-400", title: "Application for Naturalization" },
];

export default function ImmigrationPreview() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState("");
  const [path, setPath] = useState<"" | "information" | "appointment">("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState("");
  const [payment, setPayment] = useState<"none" | "failed" | "confirmed" | "booked">("none");
  const [slot, setSlot] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.sessionStorage.getItem("jge-immigration-preview-form") ?? "";
      if (forms.some((form) => form.id === saved)) setSelected(saved);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const choose = (id: string) => {
    setSelected(id);
    window.sessionStorage.setItem("jge-immigration-preview-form", id);
    setPath(""); setAnswer(""); setResult(""); setPayment("none"); setSlot("");
  };
  return <main className="min-h-screen bg-[#F7F9FC] px-4 pb-20 pt-32 sm:px-8 sm:pt-36"><div className="mx-auto max-w-5xl">
    <h1 className="font-heading text-4xl font-semibold text-[#101B35]">{t("Immigration Services")}</h1>
    <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-950">{t("Preview only. Use fictional information. Payments, real appointments and document uploads are disabled.")}</p>
    <Link href="/policies#immigration" className="mt-4 inline-block text-sm font-semibold text-[#145DFF] underline">{t("Immigration Services Policies")}</Link>
    <div className="mt-8 grid gap-4 md:grid-cols-3">{forms.map((form) => <article key={form.id} className={`flex flex-col rounded-2xl border bg-white p-5 ${selected === form.id ? "border-[#145DFF]" : "border-slate-200"}`}>
      <h2 className="text-xl font-bold text-[#101B35]">{form.id}</h2><p className="mb-5 mt-2 text-sm text-slate-600">{t(form.title)}</p>
      <button type="button" aria-pressed={selected === form.id} onClick={() => choose(form.id)} className="mt-auto min-h-11 rounded-full bg-[#101B35] px-4 text-sm font-bold text-white">{t("Select Form")}</button>
    </article>)}</div>
    {selected && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <h2 className="text-lg font-bold text-[#101B35]">{t("Selected form")} · {selected}</h2>
      <div className="mt-4 flex flex-wrap gap-3">{([ ["information", "Submit My Information"], ["appointment", "Book an Online Appointment"] ] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={path === key} onClick={() => { setPath(key); setResult(""); setAnswer(""); }} className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold text-[#101B35]">{t(label)}</button>)}</div>
      {path === "information" && <form className="mt-5 space-y-3" onSubmit={(event) => { event.preventDefault(); setAnswer(""); setResult("Demo response received. No information was sent or saved."); }}>
        <label className="block text-sm font-semibold text-[#101B35]">{t("Fictional written response")}<textarea required value={answer} onChange={(event) => setAnswer(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-300 p-3" /></label>
        <button className="rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">{t("Submit My Information")}</button>
      </form>}
      {path === "appointment" && <div className="mt-5 space-y-4">
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setPayment("confirmed"); setResult(""); setSlot(""); }} className="rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">{t("Simulate confirmed payment")}</button><button type="button" onClick={() => { setPayment("failed"); setResult("Demo payment failed. Calendar remains unavailable."); setSlot(""); }} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold">{t("Simulate failed payment")}</button></div>
        {payment === "confirmed" && <form onSubmit={(event) => { event.preventDefault(); if (slot) { setPayment("booked"); setResult("Demo appointment confirmed. No real appointment was created."); } }} className="space-y-3">
          <label className="block text-sm font-semibold text-[#101B35]">{t("Choose a demo appointment time")}<select required value={slot} onChange={(event) => setSlot(event.target.value)} className="mt-2 block rounded-xl border border-slate-300 p-3"><option value="">{t("Select")}</option><option value="slot-1">{t("Demo slot 1")}</option><option value="slot-2">{t("Demo slot 2")}</option></select></label>
          <button className="rounded-full bg-[#101B35] px-5 py-3 text-sm font-bold text-white">{t("Confirm demo appointment")}</button>
        </form>}
      </div>}
      {result && <p role="status" className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-[#101B35]">{t(result)}</p>}
    </section>}
  </div></main>;
}
