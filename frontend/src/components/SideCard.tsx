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
      {/* 휴대폰에서는 부제목이 제목 아래 줄로 내려가서 "더 보기"를 밀어내지 않음 */}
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
