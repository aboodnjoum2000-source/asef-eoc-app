import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Copyright } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Features, Trust } from '@/components/Sections';
import Plans from '@/components/Plans';
import Contact from '@/components/Contact';
import OpsConsole from '@/components/OpsConsole';

function App() {
  const [demoOpen, setDemoOpen] = useState(() => location.hash === '#demo');
  useEffect(() => {
    const sync = () => setDemoOpen(location.hash === '#demo');
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const closeMap = useCallback(() => {
    setDemoOpen(false);
    if (location.hash === '#demo') history.replaceState(null, '', '#top');
  }, []);
  const [requestedPlan, setRequestedPlan] = useState<string | null>(null);

  const openContactWithPlan = (planName: string) => {
    setRequestedPlan(planName);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-950">
      <Navbar />
      <Hero onStartDemo={() => { location.hash = 'demo'; setDemoOpen(true); }} />
      <Features />
      <Trust />
      <Plans onContact={openContactWithPlan} />
      <Contact planName={requestedPlan} />

      <footer className="border-t border-white/5 bg-neutral-950 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-neutral-500 sm:flex-row sm:px-6">
          <p className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-brand-400" />
            ASEF EOC — منظومة عاصف لإدارة الطوارئ والأزمات
          </p>
          <p className="flex items-center gap-1.5">
            <Copyright className="h-3.5 w-3.5" />
            {new Date().getFullYear()} جميع الحقوق محفوظة
          </p>
        </div>
      </footer>

      <OpsConsole open={demoOpen} onClose={closeMap} />
    </div>
  );
}

export default App;
