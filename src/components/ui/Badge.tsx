import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  tone?: 'emerald' | 'rose' | 'amber' | 'indigo' | 'cyan' | 'slate';
  className?: string;
}

const TONES: Record<NonNullable<BadgeProps['tone']>, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
  slate: 'bg-white/5 text-slate-400 border-white/10',
};

export default function Badge({ children, tone = 'slate', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}