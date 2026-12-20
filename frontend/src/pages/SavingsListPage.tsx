import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { Pagination } from '../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import type { Page, SavingsListItem } from '../types/api';

const TERMS = [6, 12, 24, 36];

export default function SavingsListPage() {
  const [params, setParams] = useSearchParams();
  const termParam = Number(params.get('term'));
  const term = TERMS.includes(termParam) ? termParam : null;
  const bank = params.get('bank') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<SavingsListItem> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<Page<SavingsListItem>>('/savings', { params: { term: term ?? undefined, bank: bank || undefined, page } })
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, '적금 목록을 불러오지 못했어요'));
      });
    return () => {
      active = false;
    };
  }, [term, bank, page]);

  // 바뀐 값만 덮어쓰고, 빈 값은 주소에서 지우기 (필터가 바뀌면 1페이지로)
  const update = (next: { term?: number | null; bank?: string; page?: number }) => {
    const merged = { term, bank, page: 1, ...next };
    const q: Record<string, string> = {};
    if (merged.term) q.term = String(merged.term);
    if (merged.bank) q.bank = merged.bank;
    if (merged.page > 1) q.page = String(merged.page);
    setParams(q);
  };

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm ${
      active ? 'bg-brand-500 text-white' : 'border border-brand-100 bg-white text-slate-600 hover:bg-brand-50'
    }`;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">적금 비교</h1>
        <p className="mt-1 text-sm text-slate-500">은행별 적금을 최고 금리가 높은 순서로 보여줘요</p>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => update({ term: null })} className={chip(term === null)}>
          전체 기간
        </button>
        {TERMS.map((t) => (
          <button key={t} type="button" onClick={() => update({ term: t })} className={chip(term === t)}>
            {t}개월
          </button>
        ))}
        {bank && (
          <button
            type="button"
            onClick={() => update({ bank: '' })}
            className="ml-auto rounded-full bg-brand-100 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-200"
            aria-label={`${bank} 필터 해제`}
          >
            {bank} ✕
          </button>
        )}
      </div>

      {error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : !data ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <Empty>조건에 맞는 적금이 없어요</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((s) => (
            <div
              key={s.id}
              className="relative rounded-2xl border border-brand-100 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => update({ bank: s.bankName })}
                className="relative z-10 text-xs font-medium text-slate-500 hover:text-brand-600 hover:underline"
                title="이 은행 상품만 보기"
              >
                {s.bankName}
              </button>
              <Link to={`/savings/${s.id}`} className="mt-1 line-clamp-2 font-semibold text-slate-900 after:absolute after:inset-0">
                {s.name}
              </Link>
              <p className="mt-4 text-xs text-slate-400">최고 금리</p>
              {s.topRate === null ? (
                <p className="text-sm text-slate-400">금리 정보 없음</p>
              ) : (
                <p className="text-2xl font-bold text-brand-600">{s.topRate.toFixed(2)}%</p>
              )}
            </div>
          ))}
        </div>
      )}

      {data && <Pagination page={page} totalPages={data.totalPages} onChange={(n) => update({ page: n })} />}
    </div>
  );
}
