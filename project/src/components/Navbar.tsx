import { ShieldAlert, Phone, Radio, Activity } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-neutral-950/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 ring-1 ring-brand-400/40">
            <ShieldAlert className="h-5 w-5 text-brand-300" />
          </span>
          <span className="leading-tight">
            <span className="block font-heading text-lg font-black text-white">ASEF EOC</span>
            <span className="block text-xs text-neutral-400">منظومة عاصف لإدارة الطوارئ</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm text-neutral-300 md:flex">
          <a href="#features" className="transition hover:text-brand-300">المزايا</a>
          <a href="#demo" className="transition hover:text-brand-300">العرض الحي</a>
          <a href="#plans" className="transition hover:text-brand-300">الباقات</a>
          <a href="#trust" className="transition hover:text-brand-300">الأمان</a>
        </nav>

        <a
          href="#contact"
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-400"
        >
          <Phone className="h-4 w-4" />
          اطلب عرضاً
        </a>
      </div>

      <div className="border-t border-white/5 bg-brand-950/40">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-hidden px-4 py-1.5 text-[11px] text-brand-200/80 sm:px-6">
          <Radio className="h-3 w-3 shrink-0 animate-pulse text-brand-300" />
          <Activity className="h-3 w-3 shrink-0 text-brand-300" />
          <span>غرفة عمليات تعمل على مدار الساعة — نسخة عرض تفاعلية متاحة أدناه</span>
        </div>
      </div>
    </header>
  );
}
