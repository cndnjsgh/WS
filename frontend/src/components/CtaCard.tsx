import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Props = { title: string; desc: string; label?: string; children?: ReactNode };

export function CtaCard({ title, desc, label = '적금 추천 받기', children }: Props) {
  return (
    <section className="rounded-2xl bg-brand-500 p-6 text-white">
      <p className="font-semibold">{title}</p>
      {children}
      <p className="mt-1 text-sm text-brand-100">{desc}</p>
      <Link
        to="/recommend"
        className="mt-4 block whitespace-nowrap rounded-lg bg-white py-2 text-center text-sm font-medium text-brand-700 hover:bg-brand-50"
      >
        {label} →
      </Link>
    </section>
  );
}
