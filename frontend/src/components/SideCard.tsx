import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Props = {
  title: string;
  sub?: string;
  moreTo?: string;
  moreLabel?: string;
  children: ReactNode;
};

// 제목 + 오른쪽 "더 보기" 링크가 있는 흰 카드 (메인과 사이드바에서 사용)
export function SideCard({ title, sub, moreTo, moreLabel = '더 보기', children }: Props) {
  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-6">
      <div className="mb-3 flex items-baseline gap-2">
        <h2 className="whitespace-nowrap font-semibold text-slate-900">{title}</h2>
        {sub && <span className="truncate text-xs text-slate-400">{sub}</span>}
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
