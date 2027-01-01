import { Check, Sparkles } from 'lucide-react';
import { PLANS } from '@/data/content';

export default function Plans({ onContact }: { onContact: (planName: string) => void }) {
  return (
    <section id="plans" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold text-brand-300">باقات الاشتراك</p>
        <h2 className="mt-2 font-heading text-3xl font-black text-white sm:text-4xl">
          أسعار واضحة، بدون مفاجآت
        </h2>
        <p className="mt-4 text-neutral-400">
          اشتراك شهري لكل مؤسسة + رسم تفعيل لمرة واحدة يشمل الإعداد والتدريب وهوية بصري باسمكم.
          الأسعار قابلة للتفاوض حسب حجم المؤسسة.
        </p>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col rounded-2xl p-8 transition duration-300 hover:-translate-y-1 ${
              plan.highlighted
                ? 'card-glow bg-gradient-to-b from-brand-900/60 to-neutral-900 ring-2 ring-brand-400/50'
                : 'card-glow bg-neutral-900/60'
            }`}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 right-6 flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" />
                الأكثر طلباً
              </span>
            )}
            <h3 className="font-heading text-xl font-black text-white">{plan.name}</h3>
            <p className="mt-1 text-sm text-brand-300">{plan.tagline}</p>

            <div className="mt-6">
              <div className="font-heading text-3xl font-black text-white">{plan.monthly}</div>
              <div className="mt-1 text-sm text-neutral-400">{plan.setup}</div>
            </div>

            <p className="mt-5 rounded-lg bg-white/5 p-3 text-xs leading-relaxed text-neutral-300">
              {plan.audience}
            </p>

            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-neutral-200">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => onContact(plan.name)}
              className={`mt-8 rounded-xl px-6 py-3 text-sm font-bold transition ${
                plan.highlighted
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30 hover:bg-brand-400'
                  : 'border border-white/15 bg-white/5 text-neutral-100 hover:border-brand-400/50 hover:text-brand-200'
              }`}
            >
              اطلب هذه الباقة
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
