"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, UserRound, UserPlus } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n";

export default function NavbarAvatar({ onNavigate, mobile = false }: { onNavigate: () => void; mobile?: boolean }) {
  const { t } = useLanguage();
  const panelId = useId();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const client = createClient();
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const name = String(user?.user_metadata?.full_name || user?.email || "").trim();
  const initials = name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
  const navigate = () => {
    setOpen(false);
    onNavigate();
  };
  const signOut = async () => {
    if (!isSupabaseConfigured()) return;
    const { error: signOutError } = await createClient().auth.signOut();
    if (signOutError) {
      setError(true);
      return;
    }
    navigate();
    router.refresh();
  };
  const itemClass = "flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-semibold text-[#101B35] transition hover:bg-[#F1F5FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF]";

  return (
    <div ref={container} className={mobile ? "relative w-full" : "relative shrink-0"}>
      <div className="flex items-center gap-3">
      <button
        ref={trigger}
        type="button"
        aria-label={t("Account")}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => { setOpen(!open); setError(false); }}
        className="grid size-10 place-items-center rounded-full border border-[#DCE5F2] bg-gradient-to-br from-[#F3F7FF] to-[#DCE8FF] text-sm font-bold text-[#101B35] shadow-sm transition hover:border-[#145DFF]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145DFF] focus-visible:ring-offset-2"
      >
        {user && initials ? initials : <UserRound size={19} aria-hidden="true" />}
      </button>
      {mobile && <span className="text-sm font-semibold text-[#101B35]">{t("Account")}</span>}
      </div>
      {open && (
        <div id={panelId} className={`z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_16px_45px_rgba(16,27,53,0.18)] ${mobile ? "mt-2 w-full" : "absolute right-0 top-[calc(100%+0.7rem)] w-52"}`}>
          {user ? (
            <>
              <p className="break-all px-3 py-2 text-xs text-slate-500">{name}</p>
              <Link href="/account" onClick={navigate} className={itemClass}><UserRound size={16} />{t("My account")}</Link>
              <button type="button" onClick={signOut} className={itemClass}><LogOut size={16} />{t("Sign out")}</button>
              {error && <p role="alert" className="px-3 py-2 text-xs text-red-700">{t("Unable to sign out. Please try again.")}</p>}
            </>
          ) : (
            <>
              <Link href="/login" onClick={navigate} className={itemClass}><LogIn size={16} />{t("Log In")}</Link>
              <Link href="/signup" onClick={navigate} className={itemClass}><UserPlus size={16} />{t("Sign Up")}</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
