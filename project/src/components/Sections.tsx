import { FEATURES } from '@/data/content';
import { TRUST_ITEMS } from '@/data/content';

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-bold text-brand-300">لماذا ASEF EOC؟</p>
        <h2 className="mt-2 font-heading text-3xl font-black text-white sm:text-4xl">
          كل ما تحتاجه غرفة العمليات في نظام واحد
        </h2>
        <p className="mt-4 text-neutral-400">
          مصمم مع بلديات وفرق ميدانية: من أول بلاغ هاتفي حتى التقرير النهائي للإدارة.
        </p>
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="card-glow group rounded-2xl bg-neutral-900/60 p-6 transition duration-300 hover:-translate-y-1 hover:bg-neutral-900"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 ring-1 ring-brand-400/30 transition group-hover:bg-brand-500/20">
              <f.icon className="h-6 w-6 text-brand-300" />
            </span>
            <h3 className="mt-5 font-heading text-lg font-bold text-white">{f.title}</h3>
            <p className="mt-2 leading-[150%] text-neutral-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Trust() {
  return (
    <section id="trust" className="border-y border-white/5 bg-neutral-900/40">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-brand-300">أمان وثقة</p>
          <h2 className="mt-2 font-heading text-3xl font-black text-white sm:text-4xl">
            بياناتكم ملك لكم وحدهم
          </h2>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((t) => (
            <div key={t.title} className="rounded-2xl border border-white/5 bg-neutral-950/60 p-6">
              <t.icon className="h-7 w-7 text-brand-300" />
              <h3 className="mt-4 font-heading font-bold text-white">{t.title}</h3>
              <p className="mt-2 text-sm leading-[150%] text-neutral-400">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
