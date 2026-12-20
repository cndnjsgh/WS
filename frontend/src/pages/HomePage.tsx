import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../auth/auth-context';
import { Badge } from '../components/ui/Badge';
import { SideCard } from '../components/SideCard';
import type { HomeResponse } from '../types/api';

const won = (n: number) => Math.round(n).toLocaleString('ko-KR');
const monthDay = (d: string) => {
  const x = new Date(d);
  return `${x.getMonth() + 1}월 ${x.getDate()}일`;
};

export default function HomePage() {
  const { me } = useAuth();
  const [params] = useSearchParams();
  const withdrawn = params.get('withdrawn') === '1'; // 8-5 탈퇴 후 돌아온 경우
  const [home, setHome] = useState<HomeResponse | null>(null);

  // 로그인 상태가 바뀌면 북마크 칸 때문에 다시 불러오기
  useEffect(() => {
    let active = true;
    api
      .get<HomeResponse>('/home')
      .then((res) => {
        if (active) setHome(res.data);
      })
      .catch(() => {
        if (active) setHome(null);
      });
    return () => {
      active = false;
    };
  }, [me?.id]);

  return (
    <div className="space-y-6">
      {withdrawn && (
        <p className="rounded-xl bg-brand-100 px-4 py-3 text-sm text-brand-700">탈퇴가 완료됐어요. 그동안 WS를 이용해주셔서 고마워요.</p>
      )}
      <section className="rounded-3xl bg-linear-to-br from-brand-400 to-brand-600 px-8 py-14 text-center text-white">
        <p className="text-sm font-medium text-brand-100">
          {me ? `${me.nickname}님, 환영해요` : '적금 추천 · 금융 뉴스 · 커뮤니티'}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">나에게 맞는 적금, 수령액으로 비교하세요</h1>
        <p className="mt-3 text-brand-50">월 납입액과 기간만 넣으면 만기에 받는 금액이 많은 순서로 알려드려요</p>
        <Link
          to="/recommend"
          className="mt-8 inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white px-10 py-5 text-lg font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          적금 추천 받기 →
        </Link>
        {home && (
          <p className="mt-5 text-sm text-brand-100">
            은행·저축은행 적금 {won(home.productCount)}개 비교 중 · 매일 오전 6시 갱신
          </p>
        )}
      </section>

      {home && (
        <>
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {home.bestRates.map((b) => (
              <Link
                key={b.term}
                to={`/savings/${b.productId}`}
                className="rounded-2xl border border-brand-100 bg-white p-5 transition hover:border-brand-300"
              >
                <p className="text-sm text-slate-400">{b.term}개월 최고 금리</p>
                <p className="text-2xl font-bold text-brand-600">{b.rate.toFixed(2)}%</p>
                <p className="truncate text-xs text-slate-400">
                  {b.bankName} · {b.name}
                </p>
              </Link>
            ))}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <SideCard title="12개월 수령액 TOP 5" sub="월 30만 원 · 세후 · 기본 금리 기준" moreTo="/recommend" moreLabel="전체 보기">
                <ul>
                  {home.top5.map((s) => (
                    <li key={s.productId} className="border-b border-brand-50 last:border-0">
                      <Link to={`/savings/${s.productId}`} className="flex items-center gap-3 py-3">
                        <span className={`w-6 text-lg font-bold ${s.rank <= 3 ? 'text-brand-500' : 'text-slate-300'}`}>
                          {s.rank}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 text-xs text-slate-400">
                            {s.bankName}
                            <Badge tone={s.finGroup === '1금융권' ? 'brand' : 'gray'}>{s.finGroup}</Badge>
                          </p>
                          <p className="truncate text-slate-900">{s.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="whitespace-nowrap font-semibold text-brand-600">
                            {won(s.principal + s.afterTaxInterest)}원
                          </p>
                          <p className="whitespace-nowrap text-xs text-slate-400">
                            기본 {s.baseRate.toFixed(2)}% · {s.intrRateTypeName}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SideCard>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <SideCard title="금융 뉴스" moreTo="/info">
                  <ul>
                    {home.news.map((n) => (
                      <li key={n.id} className="border-b border-brand-50 last:border-0">
                        <Link to={`/info/${n.id}`} className="block py-3">
                          <p className="text-xs text-slate-400">
                            {n.publisher} · {monthDay(n.publishedAt)}
                          </p>
                          <p className="truncate text-sm text-slate-900">{n.title}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </SideCard>

                <SideCard title="새로 등록된 적금" moreTo="/savings">
                  <ul>
                    {home.newProducts.map((p) => (
                      <li key={p.productId} className="border-b border-brand-50 last:border-0">
                        <Link to={`/savings/${p.productId}`} className="flex items-center gap-2 py-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-slate-400">
                              {p.bankName} · {monthDay(p.startDay)}
                            </p>
                            <p className="truncate text-sm text-slate-900">{p.name}</p>
                          </div>
                          {p.isNew && <Badge>NEW</Badge>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </SideCard>
              </div>
            </div>

            <div className="space-y-6">
              {home.bookmarks ? (
                <SideCard title="내 북마크" sub={`${home.bookmarks.count}개`} moreTo="/me/bookmarks" moreLabel="전체">
                  {home.bookmarks.items.length === 0 ? (
                    <p className="py-2 text-sm text-slate-400">아직 북마크한 적금이 없어요</p>
                  ) : (
                    <ul>
                      {home.bookmarks.items.map((b) => (
                        <li key={b.productId} className={`border-b border-brand-50 last:border-0 ${b.isActive ? '' : 'opacity-50'}`}>
                          <Link to={`/savings/${b.productId}`} className="flex items-center gap-2 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-slate-400">{b.bankName}</p>
                              <p className="truncate text-sm text-slate-900">{b.name}</p>
                            </div>
                            {b.isActive ? (
                              <span className="text-sm text-brand-600">{b.topRate === null ? '-' : `${b.topRate.toFixed(2)}%`}</span>
                            ) : (
                              <Badge tone="gray">판매 종료</Badge>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </SideCard>
              ) : (
                <SideCard title="내 북마크">
                  <p className="text-sm text-slate-500">로그인하면 북마크한 적금을 여기서 바로 볼 수 있어요</p>
                  <Link to="/login" className="mt-3 inline-block text-sm text-brand-600">
                    로그인 →
                  </Link>
                </SideCard>
              )}

              <SideCard title="인기 게시글" moreTo="/posts" moreLabel="게시판">
                <ol>
                  {home.popularPosts.map((p, i) => (
                    <li key={p.id} className="border-b border-brand-50 last:border-0">
                      <Link to={`/posts/${p.id}`} className="flex items-center gap-3 py-2.5 text-sm">
                        <span className="w-4 font-bold text-brand-500">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-slate-900">{p.title}</span>
                        <span className="whitespace-nowrap text-xs text-slate-400">♥ {p.likeCount}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </SideCard>

              <section className="rounded-2xl border border-brand-200 bg-brand-100 p-6 text-brand-700">
                <p className="font-semibold">적금 이자, 이렇게 계산돼요</p>
                <p className="mt-2 text-sm leading-6">
                  매달 넣은 돈마다 예치 기간이 달라서, 12개월 연 4% 단리 적금의 실제 이자는 원금의 약 2.2%예요.
                </p>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
