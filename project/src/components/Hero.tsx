import { type LucideIcon, ShieldCheck, CheckCircle2 } from 'lucide-react';

export function Hero({ onStartDemo }: { onStartDemo: () => void }) {
  return (
    <section id="top" className="grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-sm text-brand-200">
            <ShieldCheck className="h-4 w-4" />
            نسخة تجارية مستقلة — ASEF EOC
          </span>
          <h1 className="mt-6 font-heading text-4xl font-black leading-[120%] text-white sm:text-6xl">
            منظومة عاصف لإدارة
            <span className="text-brand-300"> الطوارئ والأزمات</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-[150%] text-neutral-300">
            خارطة تفاعلية، إدارة بلاغات لحظية، توجيه فرق الإسعاف والإطفاء والإنقاذ، وتقارير جاهزة
            للإدارة — كل ذلك من رابط واحد يعمل في المتصفح، ببيانات معزولة لكل مؤسسة.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={onStartDemo}
              className="w-full rounded-xl bg-brand-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-brand-500/30 transition hover:-translate-y-0.5 hover:bg-brand-400 sm:w-auto"
            >
              جرّب غرفة العمليات مباشرة
            </button>
            <a
              href="#plans"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-8 py-4 text-base font-bold text-neutral-100 transition hover:border-brand-400/50 hover:text-brand-200 sm:w-auto"
            >
              شاهد الباقات والأسعار
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-neutral-400">
            {['بدون تثبيت أي برنامج', 'عزل كامل لبيانات كل عميل', 'تعمل بالعربية بالكامل'].map((t) => (
              <span key={t} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-400" />
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
