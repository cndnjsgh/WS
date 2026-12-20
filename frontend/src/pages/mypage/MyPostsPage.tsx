import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { errorMessage } from '../../api/error-message';
import { Pagination } from '../../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../../components/ui/States';
import type { MyPost, Page } from '../../types/api';
import { dateText, type MyPageContext } from './common';

export default function MyPostsPage() {
  const { reloadSummary } = useOutletContext<MyPageContext>();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<MyPost> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      api
        .get<Page<MyPost>>('/me/posts', { params: { page } })
        .then((res) => setData(res.data))
        .catch((err) => setError(errorMessage(err, '글을 불러오지 못했어요'))),
    [page],
  );

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!confirm('이 글을 삭제할까요? 댓글과 좋아요도 함께 사라져요.')) return;
    try {
      await api.delete(`/posts/${id}`);
      await load();
      reloadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-slate-900">내가 쓴 글</h1>
        {data && <p className="text-sm text-slate-400">{data.total}개</p>}
        <Link to="/posts/new" className="ml-auto rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          글쓰기
        </Link>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!data ? (
        !error && <Loading />
      ) : data.items.length === 0 ? (
        <Empty>아직 쓴 글이 없어요</Empty>
      ) : (
        <ul className="rounded-2xl border border-brand-100 bg-white px-6">
          {data.items.map((p) => (
            <li key={p.id} className="flex items-center gap-4 border-b border-brand-50 py-4 last:border-0">
              <Link to={`/posts/${p.id}`} className="min-w-0 flex-1">
                <p className="truncate text-slate-900">
                  {p.title}
                  {p.commentCount > 0 && <span className="ml-1 text-xs text-slate-400">[{p.commentCount}]</span>}
                </p>
                <p className="text-xs text-slate-400">
                  {dateText(p.createdAt)}
                  {p.updatedAt && ` · ${dateText(p.updatedAt)} 수정`} · ♥ {p.likeCount}
                </p>
              </Link>
              <div className="flex gap-3 whitespace-nowrap text-sm text-slate-400">
                <Link to={`/posts/${p.id}/edit`} className="hover:text-brand-600">
                  수정
                </Link>
                <button type="button" onClick={() => remove(p.id)} className="hover:text-red-500">
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && <Pagination page={page} totalPages={data.totalPages} onChange={(n) => setParams({ page: String(n) })} />}
    </div>
  );
}
