export default function AccountSidePanel({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description: string;
}) {
  return (
    <aside className="relative hidden min-h-[450px] flex-col justify-between overflow-hidden rounded-[1.4rem] bg-gradient-to-br from-[#172744] via-[#101B35] to-[#0A1326] p-8 text-white lg:flex xl:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/10 bg-[#145DFF]/15 blur-[1px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full border border-[#FFD166]/20" />
      <div className="relative">
        <p className="text-2xl font-black tracking-[-0.07em] text-white">JGE<span className="ml-2 font-light text-white/35">/</span></p>
        <p className="mt-12 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD166]">{kicker}</p>
        <h2 className="mt-4 max-w-sm font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.045em] xl:text-[2.75rem]">{title}</h2>
        <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/75">{description}</p>
      </div>
      <div className="relative flex items-center gap-3 border-t border-white/10 pt-5">
        <span className="grid size-9 place-items-center rounded-full bg-white/10 text-xs font-bold text-[#FFD166]">J</span>
        <div>
          <p className="text-xs font-bold text-white">Jovany G. Estinvil</p>
          <p className="mt-0.5 text-[11px] text-blue-100/55">Tax Preparer &amp; Business Consultant</p>
        </div>
      </div>
    </aside>
  );
}
