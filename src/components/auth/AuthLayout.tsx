import type { ReactNode } from 'react';
import { Activity } from 'lucide-react';
import BackgroundOrbs from '../layout/BackgroundOrbs';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#030712] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#030712] to-[#030712] text-slate-200 font-sans flex items-center justify-center p-4 selection:bg-indigo-500/30 overflow-hidden relative">
      <BackgroundOrbs />
      <div className="w-full max-w-md z-10">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-2.5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.2)]">
            <Activity size={28} className="text-indigo-400" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Onyx<span className="text-indigo-500">.</span>
          </h1>
        </div>
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl shadow-2xl p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-[10px] text-slate-600 uppercase tracking-[0.25em] font-semibold">
          Trade Journal & Risk Management
        </p>
      </div>
    </div>
  );
}