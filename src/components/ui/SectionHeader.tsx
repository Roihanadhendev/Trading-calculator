import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  accent?: string;
  action?: ReactNode;
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  icon,
  accent = 'text-indigo-400',
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        {eyebrow && (
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold w-fit ${accent}`}>
            {icon}
            {eyebrow}
          </div>
        )}
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{title}</h2>
        {description && <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">{description}</p>}
      </div>
      {action}
    </div>
  );
}