import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { SideCard } from '../components/SideCard';
import { Badge } from '../components/ui/Badge';
import { Pagination } from '../components/ui/Pagination';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { InfoPost, Page } from '../types/api';

const SORTS = [
  { value: 'latest', label: '최신순' },
  { value: 'popular', label: '추천순' },
];

export default function InfoListPage() {
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<InfoPost> | null>(null);
  const [error, setError] = useState('');
  const [popular, setPopular] = useState<InfoPost[]>([]);

  useEffect(() => {
    let active = true;
    api
      .get<Page<InfoPost>>('/info-posts', { params: { sort, page } })
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, '뉴스를 불러오지 못했어요'));
      });
    return () => {
      active = false;
    };
  }, [sort, page]);

  // 추천 뉴스는 목록 API를 sort=popular로 불러서 앞의 3개만
  useEffect(() => {
    api
      .get<Page<InfoPost>>('/info-posts', { params: { sort: 'popular', page: 1 } })
      .then((res) => setPopular(res.data.items.filter((n) => n.likeCount > 0).slice(0, 3)))
      .catch(() => setPopular([]));
  }, []);

  const publishers = [...new Set((data?.items ?? []).map((n) => n.publisher))];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-bold text-slate-900">금융 뉴스</h1>
          <p className="text-sm text-slate-400">경제 기사를 모아서 보여줘요</p>
        </div>

        <div className="rounded-2xl border border-brand-100 bg-white px-6">
          <div className="flex gap-4 border-b border-brand-50 py-3 text-sm">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setParams({ sort: s.value, page: '1' })}
                className={sort === s.value ? 'font-medium text-brand-600' : 'text-slate-400 hover:text-slate-600'}
              >
                {s.label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="py-6">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          ) : !data ? (
            <Loading />
          ) : data.items.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">아직 모은 뉴스가 없어요</p>
          ) : (
            <ul>
              {data.items.map((n) => (
                <li key={n.id} className="border-b border-brand-50 py-5 last:border-0">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <Badge>{n.publisher}</Badge>
                    {new Date(n.publishedAt).toLocaleDateString('ko-KR')}
                  </p>
                  <Link to={`/info/${n.id}`} className="mt-1.5 block font-medium text-slate-900 hover:text-brand-600">
                    {n.title}
                  </Link>
                  {n.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{n.description}</p>}
                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                    ♥ {n.likeCount} · 댓글 {n.commentCount} ·
                    <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
                      원문 보기
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {data && (
          <Pagination page={page} totalPages={data.totalPages} onChange={(n) => setParams({ sort, page: String(n) })} />
        )}
      </div>

      <aside className="space-y-6 lg:pt-11">
        <SideCard title="많이 추천받은 뉴스">
          {popular.length === 0 && <p className="text-sm text-slate-400">아직 추천받은 뉴스가 없어요</p>}
          <ol>
            {popular.map((n, i) => (
              <li key={n.id} className="border-b border-brand-50 last:border-0">
                <Link to={`/info/${n.id}`} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="w-4 font-bold text-brand-500">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-slate-900">{n.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </SideCard>
        {publishers.length > 0 && (
          <SideCard title="뉴스 출처">
            <p className="text-sm leading-6 text-slate-500">{publishers.join(' · ')}</p>
            <p className="mt-1 text-xs text-slate-400">RSS로 자동 수집해요</p>
          </SideCard>
        )}
      </aside>
    </div>
  );
}
