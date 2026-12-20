import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage, errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { SavingsBadges } from '../components/SavingsBadges';
import { Pagination } from '../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import type { Page, SavingsListItem } from '../types/api';

const TERMS = [1, 3, 6, 12, 18, 24, 36]; // 18개월은 군적금(육군·해병 복무기간)

export default function SavingsListPage() {
  const { me } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const termParam = Number(params.get('term'));
  const term = TERMS.includes(termParam) ? termParam : 12;
  const banksParam = params.get('banks') ?? '';
  const banks = banksParam ? banksParam.split(',') : [];
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [allBanks, setAllBanks] = useState<string[]>([]);
  const [bankSearch, setBankSearch] = useState('');
  const [showAllBanks, setShowAllBanks] = useState(false);
  const [bankOpen, setBankOpen] = useState(false); // 휴대폰에서 은행 목록 펼치기
  const [data, setData] = useState<Page<SavingsListItem> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ banks: string[] }>('/savings/banks')
      .then((res) => setAllBanks(res.data.banks))
      .catch(() => setAllBanks([]));
  }, []);

  // 로그인 상태가 바뀌면 별표(북마크) 때문에 다시 불러오기
  useEffect(() => {
    let active = true;
    api
      .get<Page<SavingsListItem>>('/savings', { params: { term, banks: banksParam || undefined, page } })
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
  }, [term, banksParam, page, me?.id]);

  // 조건을 바꾸면 1페이지로
  const go = (next: { term?: number; banks?: string[]; page?: number }) => {
    const p = new URLSearchParams();
    p.set('term', String(next.term ?? term));
    const b = next.banks ?? banks;
    if (b.length) p.set('banks', b.join(','));
    p.set('page', String(next.page ?? 1));
    setParams(p);
  };

  const toggleBank = (name: string) =>
    go({ banks: banks.includes(name) ? banks.filter((b) => b !== name) : [...banks, name] });

  const toggleBookmark = async (item: SavingsListItem) => {
    if (!me) return navigate('/login');
    try {
      if (item.bookmarked) await api.delete(`/savings/${item.id}/bookmark`);
      else await api.post(`/savings/${item.id}/bookmark`);
      setData((d) => d && { ...d, items: d.items.map((x) => (x.id === item.id ? { ...x, bookmarked: !x.bookmarked } : x)) });
    } catch (err) {
      if (errorStatus(err) === 401) navigate('/login');
      else setError(errorMessage(err));
    }
  };

  const filteredBanks = allBanks.filter((b) => b.includes(bankSearch.trim()));
  const shownBanks = showAllBanks || bankSearch ? filteredBanks : filteredBanks.slice(0, 8);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="h-fit rounded-2xl border border-brand-100 bg-white p-5 text-sm">
        <p className="mb-2 font-semibold text-slate-900">기간</p>
        {/* 휴대폰에서는 기간을 4칸씩 두 줄로 */}
        <div className="grid grid-cols-4 lg:grid-cols-1">
          {TERMS.map((t) => (
            <FilterCheck key={t} round label={`${t}개월`} checked={term === t} onClick={() => go({ term: t })} />
          ))}
        </div>

        {/* 휴대폰에서는 은행 목록을 접어두고 버튼으로 펼치기 */}
        <button
          type="button"
          onClick={() => setBankOpen((v) => !v)}
          className="mt-4 flex w-full items-center justify-between rounded-lg bg-brand-50 px-3 py-2 text-left lg:hidden"
        >
          <span className="font-semibold text-slate-900">
            은행 선택{banks.length > 0 && <span className="ml-1 text-brand-600">{banks.length}</span>}
          </span>
          <span className={`text-slate-400 transition-transform ${bankOpen ? 'rotate-180' : ''}`}>▾</span>
        </button>
        <div className={bankOpen ? 'mt-3 lg:mt-0' : 'hidden lg:block'}>
          <p className="mb-2 mt-5 hidden font-semibold text-slate-900 lg:block">은행</p>
          <input
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            placeholder="은행 이름 검색"
            className="mb-2 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-400"
          />
          {shownBanks.map((b) => (
            <FilterCheck key={b} label={b} checked={banks.includes(b)} onClick={() => toggleBank(b)} />
          ))}
          {!bankSearch && filteredBanks.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllBanks((v) => !v)}
              className="mt-1 text-xs text-slate-400 hover:text-brand-600"
            >
              {showAllBanks ? '접기' : `+ 은행 ${filteredBanks.length - 8}개 더 보기`}
            </button>
          )}
          {banks.length > 0 && (
            <button type="button" onClick={() => go({ banks: [] })} className="mt-3 block text-xs text-brand-600">
              은행 선택 초기화
            </button>
          )}
        </div>
      </aside>

      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h1 className="text-2xl font-bold text-slate-900">적금 비교</h1>
          <p className="text-sm text-slate-400">
            {term}개월 · {banks.length ? banks.join(', ') : '전체 은행'}
            {data && ` · ${data.total}개`}
          </p>
          <p className="ml-auto text-xs text-slate-400">최고 금리순</p>
        </div>

        {error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : !data ? (
          <Loading />
        ) : data.items.length === 0 ? (
          <Empty>조건에 맞는 적금이 없어요</Empty>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((s) => (
              <div
                key={s.id}
                className="relative rounded-2xl border border-brand-100 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"
              >
                <button
                  type="button"
                  aria-label={s.bookmarked ? '북마크 해제' : '북마크'}
                  onClick={() => toggleBookmark(s)}
                  className="absolute right-4 top-4 text-lg text-brand-500"
                >
                  {s.bookmarked ? '★' : '☆'}
                </button>
                <Link to={`/savings/${s.id}`} className="block">
                  <p className="pr-6 text-xs text-slate-500">{s.bankName}</p>
                  {(s.taxFree || s.govMatching) && (
                    <p className="mt-1 flex flex-wrap gap-1">
                      <SavingsBadges taxFree={s.taxFree} govMatching={s.govMatching} />
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 pr-6 font-semibold text-slate-900">{s.name}</p>
                  <p className="mt-4 text-xs text-slate-400">최고 금리</p>
                  {s.topRate === null ? (
                    <p className="text-sm text-slate-400">금리 정보 없음</p>
                  ) : (
                    <p className="text-2xl font-bold text-brand-600">{s.topRate.toFixed(2)}%</p>
                  )}
                  {s.baseRate !== null && <p className="text-xs text-slate-400">기본 {s.baseRate.toFixed(2)}%</p>}
                </Link>
              </div>
            ))}
          </div>
        )}

        {data && <Pagination page={page} totalPages={data.totalPages} onChange={(n) => go({ page: n })} />}

        <section className="flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-100 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-brand-700">금리 말고 실제 받는 돈으로 비교하고 싶다면</p>
            <p className="text-sm text-brand-700">월 납입액을 넣으면 세후 수령액 순으로 보여드려요</p>
          </div>
          <Link
            to="/recommend"
            className="whitespace-nowrap rounded-lg bg-brand-500 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-brand-600 sm:ml-auto"
          >
            적금 추천 받기 →
          </Link>
        </section>
      </div>
    </div>
  );
}

function FilterCheck({ label, checked, round = false, onClick }: { label: string; checked: boolean; round?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 py-1 text-left ${checked ? 'text-brand-600' : 'text-slate-600'}`}
    >
      <span
        className={`size-4 shrink-0 border ${round ? 'rounded-full' : 'rounded'} ${
          checked ? 'border-brand-500 bg-brand-500' : 'border-slate-300 bg-white'
        } ${checked && round ? 'shadow-[inset_0_0_0_3px_white]' : ''}`}
      />
      <span className="truncate">{label}</span>
    </button>
  );
}
