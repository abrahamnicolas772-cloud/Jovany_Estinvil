"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CalendarDays, Check, LockKeyhole } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const services = [
  { value: "personal-tax-return", label: "Personal Tax Return" },
  { value: "self-employed-freelance", label: "Self-Employed & Freelance" },
  { value: "business-tax-return", label: "Business Tax Return" },
];

const states = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
  ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["FL", "Florida"], ["GA", "Georgia"],
  ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"],
  ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"],
  ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"], ["DC", "District of Columbia"],
] as const;

const incomeTypes = [
  "Wages (W-2)",
  "Self-employment / Freelance",
  "Interest / Dividends",
  "Investments / Capital gains",
  "Retirement / Social Security",
  "Unemployment",
  "Rental income",
  "Other",
  "Not sure",
];

const filingStatuses = [
  "Single",
  "Married Filing Jointly",
  "Married Filing Separately",
  "Head of Household",
  "Qualifying Surviving Spouse",
  "I’m not sure",
];

const fieldClass = "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-[#101B35] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#145DFF] focus:ring-4 focus:ring-[#145DFF]/10";
const labelClass = "block text-sm font-bold text-[#101B35]";
const googleBookingUrl = process.env.NEXT_PUBLIC_GOOGLE_BOOKING_URL?.trim();

export default function BookingForm() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const requestedService = searchParams.get("service") ?? "";
  const initialService = services.some((item) => item.value === requestedService)
    ? requestedService
    : "";
  const [service, setService] = useState(initialService);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [stateOther, setStateOther] = useState(false);
  const [selectedIncomeTypes, setSelectedIncomeTypes] = useState<string[]>([]);
  const [otherIncome, setOtherIncome] = useState("");
  const [notice, setNotice] = useState("");
  const isBusinessQuote = service === "business-tax-return";
  const isSelfEmployed = service === "self-employed-freelance";

  useEffect(() => {
    setService(initialService);
  }, [initialService]);

  const toggleValue = (value: string, values: string[], update: (next: string[]) => void) => {
    update(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedStates.length === 0 && !stateOther) {
      setNotice(t("Please select at least one state, or choose Other / Not sure."));
      return;
    }
    if (stateOther) {
      const formData = new FormData(event.currentTarget);
      const otherStateField = isBusinessQuote ? "otherBusinessState" : "otherState";
      if (!String(formData.get(otherStateField) ?? "").trim()) {
        setNotice(t("Please enter the state you selected under Other / Not sure."));
        return;
      }
    }
    if (!isBusinessQuote && selectedIncomeTypes.length === 0) {
      setNotice(t("Please choose at least one income type, or select Not sure."));
      return;
    }
    if (!isBusinessQuote && selectedIncomeTypes.includes("Other") && !otherIncome.trim()) {
      setNotice(t("Please briefly describe the other type of income you selected."));
      return;
    }
    if (isBusinessQuote) {
      setNotice(t("Your form details have not been sent. Email Jovany to request a quote."));
      return;
    }

    if (googleBookingUrl) {
      try {
        const bookingPage = new URL(googleBookingUrl);
        if (bookingPage.protocol === "https:") {
          window.location.assign(bookingPage.toString());
          return;
        }
      } catch {
        // Keep the form on screen when the configured booking URL is invalid.
      }
    }

    setNotice(t("Online booking is not connected yet. Your form details have not been sent. Email Jovany to arrange an appointment."));
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F5F7FB] px-4 pb-16 pt-28 sm:px-6 sm:pb-20 lg:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: "url('/Back image.jpg')" }}
      />
      <div className="relative z-10 mx-auto max-w-[1050px]">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-heading text-3xl font-extrabold tracking-[-0.045em] text-[#101B35] sm:text-4xl">
            {t("Book Appointment")}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            {t("Choose your service and share a few details to get started.")}
          </p>
        </header>

        <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_8px_24px_rgba(16,27,53,0.05)] sm:p-4">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F7F8FB] p-1 sm:gap-1.5 sm:p-1.5">
            <div className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg bg-white px-1 py-2 text-center sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:text-left">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#145DFF] text-[10px] font-bold text-white">1</span>
              <span className="text-[10px] font-bold text-[#145DFF] sm:text-xs">{t("Your details")}</span>
            </div>
            <div className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:text-left">
              <span className="grid size-6 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-[10px] font-bold text-slate-500">2</span>
              <span className="text-[10px] font-semibold text-slate-500 sm:text-xs">{t("Date & time")}</span>
            </div>
            <div className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:text-left">
              <span className="grid size-6 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-[10px] font-bold text-slate-500">3</span>
              <span className="text-[10px] font-semibold text-slate-500 sm:text-xs">{t("Confirmation")}</span>
            </div>
          </div>

          <div className="px-2 pb-2 pt-5 sm:px-4 sm:pt-6">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[#101B35]">{t("Your Details")}</h2>
                <p className="mt-1 text-sm text-slate-500">{t("Choose a service and tell us how to reach you.")}</p>
              </div>
            </div>

            <form onSubmit={submitForm} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  {t("Service")}
                  <select className={fieldClass} value={service} onChange={(event) => { setService(event.target.value); setNotice(""); }} required>
                    <option value="">{t("Select a Service")}</option>
                    {services.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}
                  </select>
                </label>
                <label className={labelClass}>
                  {t("Tax Year")}
                  <select className={fieldClass} defaultValue="" required>
                    <option value="" disabled>{t("Select a year")}</option>
                    <option value="2026">2026</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  {t("Full Name")}
                  <input className={fieldClass} name="fullName" autoComplete="name" placeholder={t("Enter your full name")} required />
                </label>
                <label className={labelClass}>
                  {t("Email")}
                  <input className={fieldClass} type="email" name="email" autoComplete="email" placeholder={t("Enter your email address")} required />
                </label>
                <label className={labelClass}>
                  {t("Phone")}
                  <input className={fieldClass} type="tel" name="phone" autoComplete="tel" placeholder={t("Enter your phone number")} required />
                </label>
                {isBusinessQuote && (
                  <label className={labelClass}>
                    {t("Business Name")}
                    <input className={fieldClass} name="businessName" autoComplete="organization" placeholder={t("Enter your business name")} required />
                  </label>
                )}
              </div>

              {isBusinessQuote ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      {t("Business Type")}
                      <select className={fieldClass} name="businessType" defaultValue="" required>
                        <option value="" disabled>{t("Select a business type")}</option>
                        <option>LLC</option>
                        <option>{t("Corporation")}</option>
                        <option>{t("Partnership")}</option>
                        <option>{t("Other")}</option>
                        <option>{t("Not sure")}</option>
                      </select>
                    </label>
                    <StatePicker selected={selectedStates} onChange={setSelectedStates} other={stateOther} onOtherChange={setStateOther} business />
                  </div>
                  {stateOther && (
                    <label className={labelClass}>
                      {t("Other state(s)")}
                      <input className={fieldClass} name="otherBusinessState" placeholder={t("Enter state or states")} />
                    </label>
                  )}
                  <label className={labelClass}>
                    {t("What services does your business need?")}
                    <textarea className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#101B35] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#145DFF] focus:ring-4 focus:ring-[#145DFF]/10" name="businessServices" placeholder={t("Briefly describe the tax return or services you need")} required />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      {t("Are your income and expense records organized?")}
                      <select className={fieldClass} name="recordsOrganized" defaultValue="" required>
                        <option value="" disabled>{t("Select an answer")}</option>
                        <option>{t("Yes")}</option>
                        <option>{t("No")}</option>
                        <option>{t("I need help")}</option>
                      </select>
                    </label>
                    <label className={labelClass}>
                      {t("Does your business file a separate federal tax return?")}
                      <select className={fieldClass} name="separateFederalReturn" defaultValue="" required>
                        <option value="" disabled>{t("Select an answer")}</option>
                        <option>{t("Yes")}</option>
                        <option>{t("No")}</option>
                        <option>{t("Not sure")}</option>
                      </select>
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <StatePicker selected={selectedStates} onChange={setSelectedStates} other={stateOther} onOtherChange={setStateOther} />
                  {stateOther && (
                    <label className={labelClass}>
                      {t("Other state(s)")}
                      <input className={fieldClass} name="otherState" placeholder={t("Enter state or states")} />
                    </label>
                  )}

                  {isSelfEmployed && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        {t("What type of work do you do?")}
                        <input className={fieldClass} name="workType" placeholder={t("Enter your type of work")} required />
                      </label>
                      <label className={labelClass}>
                        {t("Are your income and expense records organized?")}
                        <select className={fieldClass} name="recordsOrganized" defaultValue="" required>
                          <option value="" disabled>{t("Select an answer")}</option>
                          <option>{t("Yes")}</option>
                          <option>{t("No")}</option>
                          <option>{t("I need help")}</option>
                        </select>
                      </label>
                    </div>
                  )}

                  <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    <fieldset className="sm:col-span-2">
                      <legend className={labelClass}>{t("Income Type")} <span className="font-medium text-slate-400">{t("(choose all that apply)")}</span></legend>
                      <div className="mt-2 grid gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-2">
                        {incomeTypes.map((item) => (
                          <label key={item} className="flex items-center gap-2 text-xs leading-5 text-slate-600">
                            <input
                              type="checkbox"
                              checked={selectedIncomeTypes.includes(item)}
                              onChange={() => toggleValue(item, selectedIncomeTypes, setSelectedIncomeTypes)}
                              className="size-4 accent-[#145DFF]"
                            />
                            {t(item)}
                          </label>
                        ))}
                      </div>
                      {selectedIncomeTypes.includes("Other") && (
                        <input className={fieldClass} value={otherIncome} onChange={(event) => setOtherIncome(event.target.value)} placeholder={t("Briefly describe other income")} aria-label={t("Describe other income")} />
                      )}
                    </fieldset>
                    <label className={labelClass}>
                      {t("Dependents")}
                      <select className={fieldClass} name="dependents" defaultValue="" required>
                        <option value="" disabled>{t("Select number")}</option>
                        {Array.from({ length: 11 }, (_, index) => <option key={index} value={index}>{index}</option>)}
                        <option>{t("Not sure")}</option>
                      </select>
                    </label>
                    <label className={labelClass}>
                      {t("Filing Status")}
                      <select className={fieldClass} name="filingStatus" defaultValue="" required>
                        <option value="" disabled>{t("Select filing status")}</option>
                        {filingStatuses.map((item) => <option key={item}>{t(item)}</option>)}
                      </select>
                    </label>
                  </div>
                </>
              )}

              <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-slate-600">
                <LockKeyhole size={16} className="mt-0.5 shrink-0 text-[#145DFF]" aria-hidden="true" />
                <p>{t("For your privacy, do not enter Social Security numbers, bank details, or tax documents in this form.")}</p>
              </div>
              <p className="text-xs leading-5 text-slate-500">{t("This form does not save or send your details. If the booking page asks for contact information, enter it there.")}</p>

              <button type="submit" className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#101B35] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#145DFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2">
                {t(isBusinessQuote ? "Submit Quote Request" : "Continue to Date & Time")}
                {isBusinessQuote ? <ArrowRight size={17} className="transition group-hover:translate-x-1" aria-hidden="true" /> : <CalendarDays size={17} aria-hidden="true" />}
              </button>

              {notice && (
                <div role="status" aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                  {t(notice)}{" "}
                  <a className="ml-1 font-bold underline underline-offset-2" href={`mailto:services@speakwithjovany.com?subject=${isBusinessQuote ? "Business%20tax%20quote%20request" : "Tax%20appointment%20request"}`}>{t("Email Jovany")}</a>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

type StatePickerProps = {
  selected: string[];
  onChange: (next: string[]) => void;
  other: boolean;
  onOtherChange: (next: boolean) => void;
  business?: boolean;
};

function StatePicker({ selected, onChange, other, onOtherChange, business = false }: StatePickerProps) {
  const { t } = useLanguage();
  const selectedNames = states.filter(([code]) => selected.includes(code)).map(([, name]) => name);
  const question = t(business
    ? "In which states does your business operate?"
    : "In which states did you live or work during the selected tax year?");

  return (
    <fieldset>
      <legend className={labelClass}>{question}</legend>
      <details className="group relative mt-2 rounded-xl border border-slate-200 bg-white shadow-sm">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm text-slate-600 outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] [&::-webkit-details-marker]:hidden">
          <span className={selected.length || other ? "font-medium text-[#101B35]" : "text-slate-400"}>
            {selectedNames.length || other ? [...selectedNames, ...(other ? [t("Other / Not sure")] : [])].join(", ") : t("Select state(s)")}
          </span>
          <span className="text-xs font-semibold text-[#145DFF]">{selected.length + Number(other)} {t("selected")}</span>
        </summary>
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-20 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-[#101B35]/10">
          <div className="grid gap-2 sm:grid-cols-2">
            {states.map(([code, name]) => (
              <label key={code} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selected.includes(code)}
                  onChange={() => onChange(selected.includes(code) ? selected.filter((item) => item !== code) : [...selected, code])}
                  className="size-4 accent-[#145DFF]"
                />
                {name}
              </label>
            ))}
            <label className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#145DFF] transition hover:bg-blue-50">
              <input type="checkbox" checked={other} onChange={(event) => onOtherChange(event.target.checked)} className="size-4 accent-[#145DFF]" />
              {t("Other / Not sure")}
            </label>
          </div>
        </div>
      </details>
    </fieldset>
  );
}
