import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { Badge } from '../components/ui/Badge';
import { Pagination } from '../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import { Tabs } from '../components/ui/Tabs';
import type { InfoPost, Page } from '../types/api';

type Sort = 'latest' | 'popular';

export default function InfoListPage() {
  const [params, setParams] = useSearchParams();
  const sort: Sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<InfoPost> | null>(null);
  const [error, setError] = useState('');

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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">금융 뉴스</h1>
        <p className="mt-1 text-sm text-slate-500">경제 기사를 1시간마다 모아 보여줘요</p>
      </div>

      <Tabs
        value={sort}
        options={[
          { value: 'latest', label: '최신순' },
          { value: 'popular', label: '추천순' },
        ]}
        onChange={(v) => setParams({ sort: v, page: '1' })}
      />

      <div className="mt-4">
        {error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : !data ? (
          <Loading />
        ) : data.items.length === 0 ? (
          <Empty>아직 모은 뉴스가 없어요</Empty>
        ) : (
          <ul className="space-y-3">
            {data.items.map((n) => (
              <li key={n.id} className="rounded-2xl border border-brand-100 bg-white p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Badge>{n.publisher}</Badge>
                  <span>{new Date(n.publishedAt).toLocaleDateString('ko-KR')}</span>
                </div>
                <Link to={`/info/${n.id}`} className="mt-2 block font-semibold text-slate-900 hover:text-brand-600">
                  {n.title}
                </Link>
                {n.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{n.description}</p>}
                <div className="mt-3 flex items-center gap-3 text-sm">
                  <span className={n.liked ? 'text-brand-600' : 'text-slate-400'}>♥ {n.likeCount}</span>
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
                    원문 보기
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {data && (
        <Pagination page={page} totalPages={data.totalPages} onChange={(n) => setParams({ sort, page: String(n) })} />
      )}
    </div>
  );
}
