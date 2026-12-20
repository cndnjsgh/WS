import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

const cards = [
  { to: '/savings', title: '적금 비교', desc: '은행별 적금 금리를 기간별로 비교해요' },
  { to: '/info', title: '금융 뉴스', desc: '경제 기사를 한곳에 모아 보여줘요' },
  { to: '/posts', title: '게시판', desc: '적금과 재테크 이야기를 나눠요' },
];

export default function HomePage() {
  const { me } = useAuth();
  const [params] = useSearchParams();
  const withdrawn = params.get('withdrawn') === '1';

  return (
    <div className="space-y-8">
      {withdrawn && (
        <p className="rounded-lg bg-brand-100 px-4 py-3 text-sm text-brand-700">
          탈퇴가 완료됐어요. 그동안 이용해 주셔서 고마워요.
        </p>
      )}
      <section className="rounded-3xl bg-linear-to-br from-brand-400 to-brand-600 px-8 py-16 text-center text-white">
        <p className="text-sm font-medium text-brand-100">
          {me ? `${me.nickname}님, 환영해요` : '적금 추천 · 금융 뉴스 · 커뮤니티'}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">나에게 맞는 적금, 수령액으로 비교하세요</h1>
        <p className="mt-3 text-brand-50">월 납입액과 기간만 넣으면 만기에 받는 금액이 많은 순서로 알려드려요</p>
        <Link
          to="/recommend"
          className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-white px-10 py-5 text-lg font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          적금 추천 받기 →
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="rounded-2xl border border-brand-100 bg-white p-6 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
          >
            <p className="font-semibold text-slate-900">{c.title}</p>
            <p className="mt-1 text-sm text-slate-500">{c.desc}</p>
            <p className="mt-4 text-sm font-medium text-brand-600">바로 가기 →</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
