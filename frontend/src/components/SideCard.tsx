import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Props = {
  title: string;
  sub?: string;
  moreTo?: string;
  moreLabel?: string;
  children: ReactNode;
};

export function SideCard({ title, sub, moreTo, moreLabel = '더 보기', children }: Props) {
  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-6">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h2 className="whitespace-nowrap font-semibold text-slate-900">{title}</h2>
        {sub && <span className="order-last w-full text-xs text-slate-400 sm:order-none sm:w-auto sm:truncate">{sub}</span>}
        {moreTo && (
          <Link to={moreTo} className="ml-auto whitespace-nowrap text-sm text-brand-600 hover:underline">
            {moreLabel} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
