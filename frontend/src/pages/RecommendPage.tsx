import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { SavingsBadges } from '../components/SavingsBadges';
import { Pagination } from '../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import { calcMaturity } from '../utils/interest';
import type { RecommendItem, RecommendResponse } from '../types/api';

const RSRV_TYPES = [
  { value: 'S', label: '정액적립식' },
  { value: 'F', label: '자유적립식' },
];
const TERMS = [1, 3, 6, 12, 18, 24, 36]; // 18개월은 군적금(육군·해병 복무기간)
const FIN_GROUPS = [
  { value: '020000', label: '1금융권 (은행)' },
  { value: '030300', label: '2금융권 (저축은행)' },
];
const TARGETS = ['누구나', '청년', '직장인', '군인', '첫 거래', '서민·저소득', '시니어', '아동·청소년', '다자녀·신혼', '장애인·보훈', '사업자', '지역 거주자', '기타'];
const SORTS = [
  { value: 'total', label: '총 수령액순' },
  { value: 'base', label: '기본 금리순' },
  { value: 'recent', label: '최신 등록순' },
] as const;
type Sort = (typeof SORTS)[number]['value'];

const PAGE_SIZE = 10; // 추천 카드는 한 페이지에 10개씩

const won = (n: number) => Math.round(n).toLocaleString('ko-KR');
const dot = (d: string) => d.replace(/-/g, '.');
const toKorean = (n: number) => {
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  return `${man ? `${man.toLocaleString('ko-KR')}만 ` : ''}${rest ? rest.toLocaleString('ko-KR') : ''}원`;
};
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function RecommendPage() {
  const [rsrvTypes, setRsrvTypes] = useState<string[]>([]);
  const [finGroups, setFinGroups] = useState<string[]>([]);
  const [term, setTerm] = useState(12);
  const [targets, setTargets] = useState<string[]>([]);
  const [showAllTargets, setShowAllTargets] = useState(false);
  const [amountText, setAmountText] = useState('300,000');
  const [monthly, setMonthly] = useState(300000);
  const [amountError, setAmountError] = useState('');
  const [sort, setSort] = useState<Sort>('total');
  const [result, setResult] = useState<RecommendResponse | null>(null);
  const [error, setError] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [page, setPage] = useState(1);
  const listTopRef = useRef<HTMLDivElement>(null);

  // 조건이 바뀌고 0.3초 동안 더 안 바뀌면 요청 (금액을 치는 동안 요청이 몰리지 않게)
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get<RecommendResponse>('/savings/recommend', {
          params: {
            monthly,
            term,
            sort,
            rsrvTypes: rsrvTypes.join(',') || undefined,
            finGroups: finGroups.join(',') || undefined,
            targets: targets.join(',') || undefined,
          },
        });
        if (!cancelled) {
          setResult(data);
          setPage(1); // 조건이 바뀌어 새 결과가 오면 1페이지부터
          setError('');
        }
      } catch {
        if (!cancelled) setError('추천 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요');
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [monthly, term, sort, rsrvTypes, finGroups, targets]);

  const onAmountChange = (text: string) => {
    const digits = text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
    setAmountText(digits ? Number(digits).toLocaleString('ko-KR') : '');
    const n = Number(digits);
    if (!digits) return setAmountError('금액을 입력하세요');
    if (n < 10000) return setAmountError('1만 원 이상 입력하세요');
    if (n > 10000000) return setAmountError('1,000만 원 이하로 입력하세요');
    setAmountError('');
    setMonthly(n);
  };

  const reset = () => {
    setRsrvTypes([]);
    setFinGroups([]);
    setTerm(12);
    setTargets([]);
    setAmountText('300,000');
    setMonthly(300000);
    setAmountError('');
    setSort('total');
    setResetKey((k) => k + 1); // 카드에 눌러둔 우대조건도 초기화
    setPage(1);
  };

  const totalPages = result ? Math.ceil(result.items.length / PAGE_SIZE) : 0;

  // 페이지만 바꾸고(새로고침 없음) 결과 목록 맨 위로 부드럽게 이동
  const changePage = (n: number) => {
    setPage(n);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const shownTargets = showAllTargets ? TARGETS : TARGETS.slice(0, 4);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">적금 추천</h1>
      <p className="mt-1 text-sm text-slate-500">조건을 고르면 만기에 받는 금액이 많은 순서로 보여드려요</p>

      <Card className="mt-5 pt-4 pb-2">
        <div className="flex items-center pb-3">
          <span className="font-medium text-slate-900">필터</span>
          <button
            type="button"
            onClick={reset}
            className="ml-auto rounded-md border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
          >
            초기화
          </button>
        </div>

        <FilterRow label="적립 방식">
          {RSRV_TYPES.map((o) => (
            <CheckOption
              key={o.value}
              label={o.label}
              checked={rsrvTypes.includes(o.value)}
              onClick={() => setRsrvTypes((l) => toggle(l, o.value))}
            />
          ))}
        </FilterRow>

        <FilterRow label="금융권">
          {FIN_GROUPS.map((o) => (
            <CheckOption
              key={o.value}
              label={o.label}
              checked={finGroups.includes(o.value)}
              onClick={() => setFinGroups((l) => toggle(l, o.value))}
            />
          ))}
        </FilterRow>

        <FilterRow label="기간">
          {TERMS.map((t) => (
            <CheckOption key={t} round label={`${t}개월`} checked={term === t} onClick={() => setTerm(t)} />
          ))}
        </FilterRow>

        <FilterRow
          label="가입 대상"
          more={
            <button
              type="button"
              aria-label="가입 대상 더보기"
              onClick={() => setShowAllTargets((v) => !v)}
              className={`text-slate-400 transition-transform ${showAllTargets ? 'rotate-180' : ''}`}
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 8l5 5 5-5" />
              </svg>
            </button>
          }
        >
          {shownTargets.map((t) => (
            <CheckOption key={t} label={t} checked={targets.includes(t)} onClick={() => setTargets((l) => toggle(l, t))} />
          ))}
        </FilterRow>

        <FilterRow label="월 납입액">
          <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-4">
            <div className="relative">
              <input
                value={amountText}
                onChange={(e) => onAmountChange(e.target.value)}
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                aria-label="월 납입액"
                className={`h-9 w-40 rounded-lg border bg-white pl-3 pr-8 text-right text-sm outline-none focus:ring-2 focus:ring-brand-100 ${
                  amountError ? 'border-red-300' : 'border-slate-200 focus:border-brand-400'
                }`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">원</span>
            </div>
            {amountError ? (
              <span className="whitespace-nowrap text-xs text-red-500">{amountError}</span>
            ) : (
              <span className="whitespace-nowrap text-xs text-slate-400">{toKorean(monthly)}</span>
            )}
          </div>
        </FilterRow>
      </Card>

      <div ref={listTopRef} className="mt-6 mb-3 flex scroll-mt-28 flex-wrap items-end gap-y-2">
        <div>
          <p className="text-sm text-slate-700">
            추천 {result?.items.length ?? 0}개
            {result?.excludedByLimit ? ` · 월 한도 초과 ${result.excludedByLimit}개 제외` : ''}
          </p>
          <p className="text-xs text-slate-400">이자소득세 15.4% 반영 · 비과세 상품은 세금 없이 계산</p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          {SORTS.map((s, i) => (
            <Fragment key={s.value}>
              {i > 0 && <span className="h-2.5 w-px bg-slate-200" />}
              <button
                type="button"
                onClick={() => setSort(s.value)}
                className={`whitespace-nowrap text-xs ${sort === s.value ? 'font-medium text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {s.label}
              </button>
            </Fragment>
          ))}
        </div>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!result && !error && <Loading />}
      {result && result.items.length === 0 && <Empty>조건에 맞는 적금이 없어요</Empty>}
      {result && result.items.length > 0 && (
        <>
          {/* 다른 페이지 카드는 숨기기만 해서, 페이지를 오가도 눌러둔 우대조건이 유지됨 */}
          <div className="space-y-3">
            {result.items.map((item, i) => (
              <div key={`${resetKey}-${item.productId}`} className={Math.floor(i / PAGE_SIZE) + 1 === page ? '' : 'hidden'}>
                <ResultCard item={item} monthly={monthly} term={term} />
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={changePage} />
        </>
      )}
    </div>
  );
}

function FilterRow({ label, children, more }: { label: string; children: ReactNode; more?: ReactNode }) {
  return (
    <div className="grid grid-cols-[84px_minmax(0,1fr)_24px] items-start border-t border-slate-100 py-3 text-sm">
      <span className="pt-0.5 font-medium text-slate-900">{label}</span>
      <div className="grid grid-cols-2 gap-y-2 sm:grid-cols-4">{children}</div>
      <div>{more}</div>
    </div>
  );
}

function CheckOption({ label, checked, round = false, onClick }: { label: string; checked: boolean; round?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 text-left text-xs ${checked ? 'text-brand-600' : 'text-slate-600'}`}
    >
      <span
        className={`flex size-4 shrink-0 items-center justify-center border text-[10px] text-white ${round ? 'rounded-full' : 'rounded'} ${
          checked ? 'border-brand-500 bg-brand-500' : 'border-slate-300 bg-white'
        } ${checked && round ? 'shadow-[inset_0_0_0_3px_white]' : ''}`}
      >
        {checked && !round && '✓'}
      </span>
      {label}
    </button>
  );
}

function ResultCard({ item, monthly, term }: { item: RecommendItem; monthly: number; term: number }) {
  const [checked, setChecked] = useState<number[]>([]); // 누른 우대조건 번호
  const [allPref, setAllPref] = useState(false); // 분석 실패한 상품의 "모두 충족" 버튼

  const bonus = item.preferences.length
    ? checked.reduce((sum, i) => sum + item.preferences[i].rate, 0)
    : allPref
      ? item.maxRate - item.baseRate
      : 0;
  const rate = Math.min(item.baseRate + bonus, item.maxRate); // 최고 금리를 넘지 않게
  const m = calcMaturity(monthly, term, rate, item.intrRateType, item.taxFree);
  const hasPref = item.preferences.length > 0 || item.maxRate > item.baseRate;

  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className={`w-8 text-2xl font-medium ${item.rank <= 3 ? 'text-brand-500' : 'text-slate-300'}`}>{item.rank}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">{item.bankName}</span>
            <Badge tone={item.finGroup === '1금융권' ? 'brand' : 'gray'}>{item.finGroup}</Badge>
            <SavingsBadges taxFree={item.taxFree} govMatching={item.govMatching} />
          </div>
          <p className="truncate font-medium text-slate-900">{item.name}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-medium text-brand-600">{rate.toFixed(2)}%</p>
          <p className="text-xs text-slate-400">
            기본 {item.baseRate.toFixed(2)} · 최고 {item.maxRate.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="ml-0 sm:ml-11 mt-2 space-y-0.5 text-xs text-slate-400">
        <p>
          가입 채널 {item.signupWay?.split(',').join(' · ') ?? '-'} · {item.intrRateTypeName} · {item.rsrvTypeName}
          {item.maxLimit !== null && ` · 월 최대 ${won(Math.floor(item.maxLimit / 10000))}만 원`}
        </p>
        <p>가입 대상 {item.signupMember ?? '-'}</p>
        {item.note ? (
          <p className="text-brand-600">{item.note}</p>
        ) : (
          <p>
            공시 시작 {dot(item.startDay)} · 공시 종료 {item.endDay ? dot(item.endDay) : '미정'}
          </p>
        )}
      </div>

      <div className="ml-0 sm:ml-11 mt-3 flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-brand-50 px-4 py-3 text-sm text-slate-500">
        <span>
          세전 {won(m.principal)} + {won(m.interest)}{' '}
          <span className="whitespace-nowrap">
            = <b className="font-medium text-slate-900">{won(m.principal + m.interest)}원</b>
          </span>
        </span>
        <span>
          {item.taxFree ? '비과세' : '세후'} {won(m.principal)} + {won(m.afterTaxInterest)}{' '}
          <span className="whitespace-nowrap">
            = <b className="font-medium text-brand-600">{won(m.principal + m.afterTaxInterest)}원</b>
          </span>
        </span>
        {/* 정부 매칭지원금은 은행 이자가 아니라 만기에 정부가 따로 주므로 수령액에 넣지 않고 안내만 */}
        {item.govMatching && (
          <span className="w-full text-xs text-amber-700">
            + 정부 매칭지원금 약 {won(m.principal)}원(원금의 100%)은 만기에 따로 받아요
          </span>
        )}
      </div>

      {hasPref && (
        <div className="ml-0 sm:ml-11 mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-400">우대조건</span>
          {item.preferences.length > 0 ? (
            item.preferences.map((p, i) => (
              <PrefButton key={i} on={checked.includes(i)} onClick={() => setChecked((c) => toggle(c, i))}>
                {p.name} {p.rate.toFixed(1)}%p
              </PrefButton>
            ))
          ) : (
            <PrefButton on={allPref} onClick={() => setAllPref((v) => !v)}>
              우대조건 모두 충족 {(item.maxRate - item.baseRate).toFixed(2)}%p
            </PrefButton>
          )}
        </div>
      )}

      {item.preferentialCondition && (
        <details className="ml-0 sm:ml-11 mt-2 text-xs text-slate-400">
          <summary className="cursor-pointer">우대조건 원문 보기</summary>
          <p className="mt-1 whitespace-pre-wrap">{item.preferentialCondition}</p>
        </details>
      )}
    </Card>
  );
}

function PrefButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
        on ? 'border-brand-500 bg-brand-500 text-white' : 'border-brand-200 bg-white text-brand-600 hover:bg-brand-50'
      }`}
    >
      {on ? '✓' : '+'} {children}
    </button>
  );
}
