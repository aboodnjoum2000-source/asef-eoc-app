import { useState } from 'react';
import { AlertCircle, Building2, Send, CheckCircle2, Mail, PhoneCall, MessageCircle } from 'lucide-react';

const SUPABASE_URL = 'https://uvuymsillgrfjxgqsaax.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-dbQDeQhWTuav954L_o2Bw_44MMtelv';

type Submission = 'idle' | 'sending' | 'saved' | 'failed';

export default function Contact({ planName }: { planName: string | null }) {
  const [org, setOrg] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submission, setSubmission] = useState<Submission>('idle');
  const sending = submission === 'sending';

  const valid = org.trim() && name.trim() && phone.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || sending) return;

    setSubmission('sending');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          organization: org.trim(),
          contact_name: name.trim(),
          phone: phone.trim(),
          plan: planName ?? 'غير محددة',
        }),
      });
      setSubmission(response.ok && (response.status === 200 || response.status === 201)
        ? 'saved'
        : 'failed');
    } catch {
      setSubmission('failed');
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const whatsappText = encodeURIComponent(
    `مرحباً، أرغب بطلب عرض لنظام ASEF EOC:\nالمؤسسة: ${org.trim()}\nالمسؤول: ${name.trim()}\nالهاتف: ${phone.trim()}\nالباقة: ${planName ?? 'غير محددة'}`
  );

  if (submission === 'saved' || submission === 'failed') {
    const saved = submission === 'saved';
    return (
      <section id="contact" className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <div className="card-glow rounded-3xl bg-neutral-900/70 p-12">
          {saved ? (
            <div role="status">
              <CheckCircle2 className="mx-auto h-14 w-14 text-brand-400" aria-hidden="true" />
              <h2 className="mt-6 font-heading text-2xl font-black text-white">تم استلام طلبكم</h2>
              <p className="mt-3 text-neutral-300">
                شكراً {name.trim()}! سنتواصل مع مؤسسة «{org.trim()}» لترتيب التجربة ومناقشة عرض السعر
                {planName ? ` لباقة ${planName}` : ''}.
              </p>
            </div>
          ) : (
            <div role="alert">
              <AlertCircle className="mx-auto h-14 w-14 text-amber-400" aria-hidden="true" />
              <h2 className="mt-6 font-heading text-2xl font-black text-white">تعذّر حفظ الطلب تلقائياً</h2>
              <p className="mt-3 text-neutral-300">
                يرجى الإرسال عبر واتساب. بيانات طلبكم جاهزة في الرسالة.
              </p>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/970568145896?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              {saved ? 'متابعة فورية عبر واتساب' : 'إرسال الطلب عبر واتساب'}
            </a>
            <button
              type="button"
              onClick={() => {
                if (saved) {
                  setOrg('');
                  setName('');
                  setPhone('');
                }
                setSubmission('idle');
              }}
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-2.5 text-sm text-neutral-200 transition hover:border-brand-400/50"
            >
              {saved ? 'إرسال طلب آخر' : 'تعديل البيانات'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="border-t border-white/5 bg-neutral-900/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold text-brand-300">ابدأ الآن</p>
          <h2 className="mt-2 font-heading text-3xl font-black text-white sm:text-4xl">
            اطلب عرضاً لمؤسستكم
          </h2>
          <p className="mt-4 max-w-md leading-[150%] text-neutral-400">
            اترك بياناتكم وسنتصل بكم لترتيب نسخة تجريبية على بياناتكم الحقيقية، ثم نتفق على السعر
            والتفاصيل. لا التزام مالي قبل موافقتكم النهائية.
          </p>
          <div className="mt-10 space-y-4 text-sm text-neutral-300">
            <p className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-brand-400" />
              aboodnjoum2000@gmail.com
            </p>
            <p className="flex items-center gap-3" dir="ltr">
              <PhoneCall className="h-5 w-5 text-brand-400" />
              +970 568 145 896
            </p>
          </div>
        </div>

        <form
          className="card-glow rounded-2xl bg-neutral-900/70 p-8"
          onSubmit={handleSubmit}
          aria-busy={sending}
        >
          <label className="block text-sm text-neutral-300">
            اسم المؤسسة
            <div className="relative mt-2">
              <Building2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                value={org}
                disabled={sending}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="مثال: بلدية المدينة"
                className="w-full rounded-xl border border-white/10 bg-neutral-950/70 py-3 pl-4 pr-10 text-white outline-none transition placeholder:text-neutral-600 focus:border-brand-400/60"
              />
            </div>
          </label>

          <label className="mt-5 block text-sm text-neutral-300">
            اسم المسؤول
            <input
              value={name}
              disabled={sending}
              onChange={(e) => setName(e.target.value)}
              placeholder="الاسم الكامل"
              className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-950/70 px-4 py-3 text-white outline-none transition placeholder:text-neutral-600 focus:border-brand-400/60"
            />
          </label>

          <label className="mt-5 block text-sm text-neutral-300">
            رقم الهاتف / واتساب
            <input
              value={phone}
              disabled={sending}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+970 568 145 896"
              dir="ltr"
              className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-950/70 px-4 py-3 text-left text-white outline-none transition placeholder:text-neutral-600 focus:border-brand-400/60"
            />
          </label>

          <div className="mt-5 rounded-xl bg-brand-500/10 px-4 py-3 text-sm text-brand-200 ring-1 ring-brand-400/25">
            الباقة المطلوبة: <strong>{planName ?? 'غير محددة — سنقترح الأنسب'}</strong>
          </div>

          <button
            type="submit"
            disabled={!valid || sending}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-brand-500/25 transition enabled:hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            {sending ? 'جاري الإرسال...' : 'إرسال الطلب'}
          </button>
        </form>
      </div>
    </section>
  );
}