import type { ReactNode } from 'react';

const tones = {
  brand: 'bg-brand-100 text-brand-700',
  gray: 'bg-slate-100 text-slate-500',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-700',
};

export function Badge({ tone = 'brand', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
