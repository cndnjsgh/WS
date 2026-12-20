import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { errorMessage } from '../../api/error-message';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { Empty, ErrorMessage, Loading } from '../../components/ui/States';
import type { MyComment, Page } from '../../types/api';
import { dateText, type MyPageContext } from './common';

const TABS = [
  { value: '', label: '전체' },
  { value: 'post', label: '게시판' },
  { value: 'info', label: '뉴스' },
];

export default function MyCommentsPage() {
  const { reloadSummary } = useOutletContext<MyPageContext>();
  const [params, setParams] = useSearchParams();
  const typeParam = params.get('type');
  const type = typeParam === 'post' || typeParam === 'info' ? typeParam : '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<MyComment> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      api
        .get<Page<MyComment>>('/me/comments', { params: { page, type: type || undefined } })
        .then((res) => setData(res.data))
        .catch((err) => setError(errorMessage(err, '댓글을 불러오지 못했어요'))),
    [page, type],
  );

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!confirm('이 댓글을 삭제할까요?')) return;
    try {
      await api.delete(`/comments/${id}`);
      await load();
      reloadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-slate-900">내가 쓴 댓글</h1>
        {data && <p className="text-sm text-slate-400">{data.total}개</p>}
      </div>

      <div className="flex gap-4 text-sm">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setParams(t.value ? { type: t.value, page: '1' } : { page: '1' })}
            className={type === t.value ? 'border-b-2 border-brand-500 pb-1 font-medium text-brand-600' : 'pb-1 text-slate-400'}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!data ? (
        !error && <Loading />
      ) : data.items.length === 0 ? (
        <Empty>아직 쓴 댓글이 없어요</Empty>
      ) : (
        <ul className="rounded-2xl border border-brand-100 bg-white px-6">
          {data.items.map((c) => (
            <li key={c.id} className="border-b border-brand-50 py-4 last:border-0">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <Badge tone={c.target === 'post' ? 'brand' : 'gray'}>{c.target === 'post' ? '게시판' : '뉴스'}</Badge>
                <span className="truncate">{c.postTitle}</span>
                <span className="ml-auto whitespace-nowrap">
                  {dateText(c.createdAt)}
                  {c.edited && ' · 수정됨'}
                </span>
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-slate-900">{c.content}</p>
              <p className="mt-1 flex gap-3 text-xs text-slate-400">
                <Link to={c.target === 'post' ? `/posts/${c.postId}` : `/info/${c.postId}`} className="hover:text-brand-600">
                  원문 보기
                </Link>
                <button type="button" onClick={() => remove(c.id)} className="hover:text-red-500">
                  삭제
                </button>
              </p>
            </li>
          ))}
        </ul>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onChange={(n) => setParams(type ? { type, page: String(n) } : { page: String(n) })}
        />
      )}
    </div>
  );
}
