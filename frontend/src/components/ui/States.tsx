import type { ReactNode } from 'react';

export function Loading() {
  return <p className="py-16 text-center text-sm text-slate-400">불러오는 중...</p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-brand-200 bg-white py-16 text-center text-sm text-slate-500">
      {children}
    </p>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{children}</p>;
}
