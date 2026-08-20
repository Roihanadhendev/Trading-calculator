import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  accent?: 'indigo' | 'emerald' | 'rose' | 'amber' | 'cyan';
}

const ACCENTS: Record<NonNullable<StatCardProps['accent']>, string> = {
  indigo: 'text-indigo-400',
  emerald: 'text-emerald-400',
  rose: 'text-rose-400',
  amber: 'text-amber-400',
  cyan: 'text-cyan-400',
};

export default function StatCard({ label, value, sub, icon, accent = 'indigo' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-5 shadow-xl transition-colors hover:bg-white/[0.04]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{label}</p>
        {icon && <span className={ACCENTS[accent]}>{icon}</span>}
      </div>
      <div className={`text-3xl font-black tracking-tight text-white`}>{value}</div>
      {sub && <p className="mt-1.5 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}