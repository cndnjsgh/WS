import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage, errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { SavingsBadges } from '../components/SavingsBadges';
import { SideCard } from '../components/SideCard';
import { Badge } from '../components/ui/Badge';
import { ErrorMessage, Loading } from '../components/ui/States';
import { calcMaturity } from '../utils/interest';
import type { PostLink, SavingsDetail, SavingsListItem, SavingsOption } from '../types/api';

const won = (n: number) => Math.round(n).toLocaleString('ko-KR');
const dot = (d: string) => d.replace(/-/g, '.');
const effective = (o: SavingsOption) => o.maxRate ?? o.baseRate ?? 0;

export default function SavingsDetailPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<SavingsDetail | null>(null);
  const [error, setError] = useState<{ id: string | undefined; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [term, setTerm] = useState(12);
  const [amountText, setAmountText] = useState('300,000');
  const [similar, setSimilar] = useState<SavingsListItem[]>([]);
  const [posts, setPosts] = useState<PostLink[]>([]);
  const monthly = Number(amountText.replace(/\D/g, '')) || 0;

  useEffect(() => {
    let active = true;
    api
      .get<SavingsDetail>(`/savings/${id}`)
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        // 12개월이 있으면 12개월, 없으면 가장 짧은 기간부터
        const terms = res.data.options.map((o) => o.saveTerm);
        if (terms.length) setTerm(terms.includes(12) ? 12 : Math.min(...terms));
      })
      .catch((err) => {
        if (active) setError({ id, text: errorStatus(err) === 404 ? '없는 상품이에요' : errorMessage(err) });
      });
    api
      .get<PostLink[]>(`/savings/${id}/posts`)
      .then((res) => {
        if (active) setPosts(res.data);
      })
      .catch(() => {
        if (active) setPosts([]);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    api
      .get<SavingsListItem[]>(`/savings/${id}/similar`, { params: { term } })
      .then((res) => {
        if (active) setSimilar(res.data);
      })
      .catch(() => {
        if (active) setSimilar([]);
      });
    return () => {
      active = false;
    };
  }, [id, term]);

  // 기간마다 금리가 가장 높은 옵션 하나 (정액/자유, 단리/복리 중)
  const bestByTerm = useMemo(() => {
    const map = new Map<number, SavingsOption>();
    for (const o of product?.options ?? []) {
      const prev = map.get(o.saveTerm);
      if (!prev || effective(o) > effective(prev)) map.set(o.saveTerm, o);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [product]);

  if (error && error.id === id) return <ErrorMessage>{error.text}</ErrorMessage>;
  // 다른 상품으로 이동했으면 새 상품이 올 때까지 로딩 표시
  if (!product || String(product.id) !== id) return <Loading />;

  const option = bestByTerm.find(([t]) => t === term)?.[1];
  const base = option?.baseRate ?? null;
  const max = option?.maxRate ?? base;
  const baseResult = option && base !== null ? calcMaturity(monthly, term, base, option.intrRateType, product.taxFree) : null;
  const maxResult =
    option && max !== null && base !== null && max > base ? calcMaturity(monthly, term, max, option.intrRateType, product.taxFree) : null;

  const toggleBookmark = async () => {
    if (!me) return navigate('/login');
    setBusy(true);
    try {
      if (product.bookmarked) await api.delete(`/savings/${product.id}/bookmark`);
      else await api.post(`/savings/${product.id}/bookmark`);
      setProduct({ ...product, bookmarked: !product.bookmarked });
    } catch (err) {
      if (errorStatus(err) === 401) navigate('/login');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-2xl border border-brand-100 bg-white p-7">
          {/* 휴대폰: 상품 정보 아래에 금리·북마크 / 넓은 화면: 오른쪽 */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
                {product.bankName}
                <Badge tone={product.finGroup === '1금융권' ? 'brand' : 'gray'}>{product.finGroup}</Badge>
                <SavingsBadges taxFree={product.taxFree} govMatching={product.govMatching} />
                {!product.isActive && <Badge tone="gray">판매 종료</Badge>}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">{product.name}</h1>
              <p className="mt-1 text-sm text-slate-400">
                {product.signupWay?.split(',').join(' · ') ?? '-'}
                {/* 직접 등록한 상품은 공시 기간이 없어서 생략 */}
                {!product.manual && ` · 공시 ${dot(product.startDay)} ~ ${product.endDay ? dot(product.endDay) : '미정'}`}
              </p>
              <p className="mt-1 text-sm text-slate-400">가입 대상 {product.signupMember ?? '-'}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-slate-400">{term}개월 최고</p>
              <p className="text-3xl font-bold text-brand-600">{max === null ? '-' : `${max.toFixed(2)}%`}</p>
              <button
                type="button"
                onClick={toggleBookmark}
                disabled={busy}
                className="mt-2 rounded-lg disabled:opacity-50 border border-brand-200 px-3 py-1.5 text-sm text-brand-600 hover:bg-brand-50"
              >
                {product.bookmarked ? '★ 북마크됨' : '☆ 북마크'}
              </button>
            </div>
          </div>
          {product.note && <p className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">{product.note}</p>}
        </section>

        <SideCard title="기간별 금리">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {bestByTerm.map(([t, o]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerm(t)}
                className={`rounded-xl p-4 text-left transition ${t === term ? 'bg-brand-100 ring-1 ring-brand-300' : 'bg-brand-50 hover:bg-brand-100'}`}
              >
                <p className="text-xs text-slate-500">
                  {t}개월 · {o.intrRateTypeName}
                </p>
                <p className="text-slate-900">{o.baseRate === null ? '-' : `${o.baseRate.toFixed(2)}%`}</p>
                <p className="text-xs text-brand-600">최고 {o.maxRate === null ? '-' : `${o.maxRate.toFixed(2)}%`}</p>
              </button>
            ))}
          </div>
        </SideCard>

        <SideCard title="우대조건">
          {product.preferences.length > 0 ? (
            <ul>
              {product.preferences.map((p, i) => (
                <li key={i} className="flex items-center border-b border-brand-50 py-3 text-sm last:border-0">
                  <span className="flex-1 text-slate-700">{p.name}</span>
                  <span className="text-brand-600">+{p.rate.toFixed(1)}%p</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {product.preferentialCondition ?? '우대조건이 없어요'}
            </p>
          )}
        </SideCard>

        <SideCard title="이 적금 이야기" moreTo="/posts" moreLabel="게시판">
          {posts.length === 0 ? (
            <p className="text-sm text-slate-400">아직 이 적금을 언급한 글이 없어요</p>
          ) : (
            <ul>
              {posts.map((p) => (
                <li key={p.id} className="border-b border-brand-50 last:border-0">
                  <Link to={`/posts/${p.id}`} className="flex items-center gap-2 py-3 text-sm">
                    <span className="min-w-0 flex-1 truncate text-slate-900">{p.title}</span>
                    <span className="text-xs text-slate-400">♥ {p.likeCount}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SideCard>
      </div>

      <aside className="space-y-6">
        <section className="rounded-2xl border border-brand-200 bg-white p-6">
          <h2 className="mb-3 font-semibold text-slate-900">수령액 계산기</h2>
          <p className="text-xs text-slate-400">월 납입액</p>
          <div className="relative mt-1">
            <input
              value={amountText}
              onChange={(e) => {
                const d = e.target.value.replace(/\D/g, '').slice(0, 9);
                setAmountText(d ? Number(d).toLocaleString('ko-KR') : '');
              }}
              inputMode="numeric"
              aria-label="월 납입액"
              className="h-10 w-full rounded-lg border border-slate-200 pl-3 pr-8 text-right outline-none focus:border-brand-400"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">원</span>
          </div>
          <p className="mt-3 text-xs text-slate-400">기간</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {bestByTerm.map(([t]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerm(t)}
                className={`rounded-full px-3 py-1 text-xs ${t === term ? 'bg-brand-500 text-white' : 'bg-brand-50 text-slate-500 hover:bg-brand-100'}`}
              >
                {t}개월
              </button>
            ))}
          </div>
          {baseResult && (
            <div className="mt-4 rounded-xl bg-brand-50 p-4">
              <p className="text-xs text-slate-400">{product.taxFree ? '비과세' : '세후'} 만기 수령액 (기본 금리)</p>
              <p className="text-2xl font-bold text-brand-600">{won(baseResult.principal + baseResult.afterTaxInterest)}원</p>
              <p className="text-xs text-slate-400">
                원금 {won(baseResult.principal)} + 이자 {won(baseResult.afterTaxInterest)}
              </p>
            </div>
          )}
          {maxResult && (
            <p className="mt-2 text-xs text-slate-500">
              우대조건을 모두 채우면 {won(maxResult.principal + maxResult.afterTaxInterest)}원
            </p>
          )}
          {baseResult && product.govMatching && (
            <p className="mt-2 text-xs text-amber-700">
              + 정부 매칭지원금 약 {won(baseResult.principal)}원(원금의 100%)은 만기에 따로 받아요
            </p>
          )}
        </section>

        <SideCard title={`비슷한 ${term}개월 적금`}>
          <ul>
            {similar.map((s) => (
              <li key={s.id} className="border-b border-brand-50 last:border-0">
                <Link to={`/savings/${s.id}`} className="flex items-center gap-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">{s.bankName}</p>
                    <p className="truncate text-sm text-slate-900">{s.name}</p>
                  </div>
                  <span className="text-sm text-brand-600">{s.topRate === null ? '-' : `${s.topRate.toFixed(2)}%`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </SideCard>
      </aside>
    </div>
  );
}
