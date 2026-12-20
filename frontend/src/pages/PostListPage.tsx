import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { CtaCard } from '../components/CtaCard';
import { SideCard } from '../components/SideCard';
import { AdminBadge } from '../components/ui/AdminBadge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Pagination } from '../components/ui/Pagination';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { Page, PostLink, PostListItem } from '../types/api';

const SORTS = [
  { value: 'latest', label: '최신순' },
  { value: 'popular', label: '인기순' },
];

export default function PostListPage() {
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const q = params.get('q') ?? '';
  const [keyword, setKeyword] = useState(q);
  const [data, setData] = useState<Page<PostListItem> | null>(null);
  const [error, setError] = useState('');
  const [popular, setPopular] = useState<PostLink[]>([]);

  useEffect(() => {
    let active = true;
    api
      .get<Page<PostListItem>>('/posts', { params: { sort, page, q: q || undefined } })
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
  }, [sort, page, q]);

  useEffect(() => {
    api
      .get<PostLink[]>('/posts/popular')
      .then((res) => setPopular(res.data))
      .catch(() => setPopular([]));
  }, []);

  // 정렬·검색을 바꾸면 1페이지로 (검색어도 주소에 남겨서 새로고침해도 유지)
  const go = (next: { sort?: string; page?: number; q?: string }) => {
    const p = new URLSearchParams();
    const kw = next.q ?? q;
    p.set('sort', next.sort ?? sort);
    p.set('page', String(next.page ?? 1));
    if (kw) p.set('q', kw);
    setParams(p);
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    go({ q: keyword.trim() });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h1 className="text-2xl font-bold text-slate-900">게시판</h1>
            <p className="text-sm text-slate-400">적금과 재테크 이야기를 나눠요</p>
          </div>
          {/* 휴대폰에서는 글쓰기를 위로 (넓은 화면은 오른쪽 사이드바) */}
          <Link
            to="/posts/new"
            className="ml-auto shrink-0 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 lg:hidden"
          >
            글쓰기
          </Link>
        </div>

        <form onSubmit={onSearch} className="flex gap-2">
          <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="제목이나 내용으로 검색" maxLength={50} />
          <Button type="submit" variant="secondary" className="shrink-0">
            검색
          </Button>
        </form>

        <div className="rounded-2xl border border-brand-100 bg-white px-6">
          <div className="flex items-center gap-4 border-b border-brand-50 py-3 text-sm">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => go({ sort: s.value })}
                className={sort === s.value ? 'font-medium text-brand-600' : 'text-slate-400 hover:text-slate-600'}
              >
                {s.label}
              </button>
            ))}
            {data && (
              <span className="ml-auto text-xs text-slate-400">
                {q ? `"${q}" 검색 결과 ` : '전체 '}
                {data.total}개
              </span>
            )}
          </div>

          {error ? (
            <div className="py-6">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          ) : !data ? (
            <Loading />
          ) : data.items.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">{q ? '검색 결과가 없어요' : '아직 글이 없어요'}</p>
          ) : (
            <ul>
              {data.items.map((p) => (
                <li key={p.id} className="border-b border-brand-50 last:border-0">
                  <Link to={`/posts/${p.id}`} className="flex items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-slate-900">
                        {p.title}
                        {p.commentCount > 0 && <span className="ml-1 text-xs text-slate-400">[{p.commentCount}]</span>}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        {p.author}
                        {p.authorIsAdmin && <AdminBadge />}
                        <span>
                          · {new Date(p.createdAt).toLocaleDateString('ko-KR')} · 조회 {p.viewCount}
                        </span>
                      </p>
                    </div>
                    <span className={`whitespace-nowrap text-sm ${p.liked ? 'text-brand-600' : 'text-slate-400'}`}>
                      ♥ {p.likeCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {data && <Pagination page={page} totalPages={data.totalPages} onChange={(n) => go({ page: n })} />}
      </div>

      <aside className="space-y-6">
        <Link to="/posts/new" className="hidden rounded-xl bg-brand-500 py-3.5 lg:block text-center font-medium text-white hover:bg-brand-600">
          글쓰기
        </Link>
        <SideCard title="이번 주 인기글">
          {popular.length === 0 ? (
            <p className="text-sm text-slate-400">아직 글이 없어요</p>
          ) : (
            <ol>
              {popular.map((p, i) => (
                <li key={p.id} className="border-b border-brand-50 last:border-0">
                  <Link to={`/posts/${p.id}`} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className="w-4 font-bold text-brand-500">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-slate-900">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </SideCard>
        <CtaCard title="어떤 적금이 좋을지 고민이라면" desc="월 납입액만 넣으면 수령액 순으로 알려드려요" />
      </aside>
    </div>
  );
}
