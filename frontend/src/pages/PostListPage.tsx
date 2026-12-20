import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { AdminBadge } from '../components/ui/AdminBadge';
import { Pagination } from '../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import { Tabs } from '../components/ui/Tabs';
import type { Page, PostListItem } from '../types/api';

type Sort = 'latest' | 'popular';

export default function PostListPage() {
  const { me } = useAuth();
  const [params, setParams] = useSearchParams();
  const sort: Sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<PostListItem> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<Page<PostListItem>>('/posts', { params: { sort, page } })
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, '목록을 불러오지 못했어요'));
      });
    return () => {
      active = false;
    };
  }, [sort, page]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">게시판</h1>
        {me && (
          <Link
            to="/posts/new"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            글쓰기
          </Link>
        )}
      </div>

      <Tabs
        value={sort}
        options={[
          { value: 'latest', label: '최신순' },
          { value: 'popular', label: '인기순' },
        ]}
        onChange={(v) => setParams({ sort: v, page: '1' })}
      />

      <div className="mt-4">
        {error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : !data ? (
          <Loading />
        ) : data.items.length === 0 ? (
          <Empty>아직 글이 없어요</Empty>
        ) : (
          <ul className="divide-y divide-brand-100 overflow-hidden rounded-2xl border border-brand-100 bg-white">
            {data.items.map((p) => (
              <li key={p.id}>
                <Link to={`/posts/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-brand-50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{p.title}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      {p.author}
                      {p.authorIsAdmin && <AdminBadge />}
                      <span>· {new Date(p.createdAt).toLocaleDateString('ko-KR')}</span>
                    </p>
                  </div>
                  <span className={`text-sm ${p.liked ? 'text-brand-600' : 'text-slate-400'}`}>♥ {p.likeCount}</span>
                </Link>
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
