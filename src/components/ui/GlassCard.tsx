import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export default function GlassCard({ children, className = '', padded = true }: GlassCardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl shadow-2xl ${padded ? 'p-6' : ''} ${className}`}
    >
      {children}
    </div>
  );
}