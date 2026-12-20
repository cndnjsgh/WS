import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { CommentSection } from '../components/CommentSection';
import { CtaCard } from '../components/CtaCard';
import { LikeButton } from '../components/LikeButton';
import { SideCard } from '../components/SideCard';
import { AdminBadge } from '../components/ui/AdminBadge';
import { Button } from '../components/ui/Button';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { PostDetail, PostLink, PostNav, RecommendResponse } from '../types/api';
import { postErrorMessage } from './post-errors';

export default function PostDetailPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [nav, setNav] = useState<PostNav | null>(null);
  const [popular, setPopular] = useState<PostLink[]>([]);
  const [best, setBest] = useState<{ name: string; total: number } | null>(null);
  const [error, setError] = useState<{ id: string | undefined; text: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get<PostDetail>(`/posts/${id}`)
      .then((res) => {
        if (active) setPost(res.data);
      })
      .catch((err) => {
        if (active) setError({ id, text: postErrorMessage(err) });
      });
    api
      .get<PostNav>(`/posts/${id}/nav`)
      .then((res) => {
        if (active) setNav(res.data);
      })
      .catch(() => {
        if (active) setNav(null);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    api
      .get<PostLink[]>('/posts/popular')
      .then((res) => setPopular(res.data))
      .catch(() => setPopular([]));
    // 오른쪽 카드: 월 30만 원 12개월 수령액 1위
    api
      .get<RecommendResponse>('/savings/recommend', { params: { monthly: 300000, term: 12 } })
      .then((res) => {
        const top = res.data.items[0];
        if (top) setBest({ name: top.name, total: top.principal + top.afterTaxInterest });
      })
      .catch(() => setBest(null));
  }, []);

  const onDelete = async () => {
    if (!post || !confirm('이 글을 삭제할까요?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post.id}`);
      navigate('/posts', { replace: true });
    } catch (err) {
      if (errorStatus(err) === 401) return navigate('/login');
      setError({ id, text: postErrorMessage(err) });
      setDeleting(false);
    }
  };

  if (error && error.id === id) return <ErrorMessage>{error.text}</ErrorMessage>;
  // 다른 글로 이동했으면 새 글이 올 때까지 로딩 표시
  if (!post || post.id !== id) return <Loading />;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Link to="/posts" className="text-sm text-slate-400 hover:text-brand-600">
          ← 게시판
        </Link>

        <article className="rounded-2xl border border-brand-100 bg-white p-8">
          <h1 className="text-2xl font-bold text-slate-900">{post.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              {post.author.startsWith('(') ? '?' : post.author.slice(0, 1)}
            </span>
            <span className="text-slate-700">{post.author}</span>
            {post.authorIsAdmin && <AdminBadge />}
            <span className="text-xs text-slate-400">
              {new Date(post.createdAt).toLocaleString('ko-KR')}
              {post.updatedAt && ' (수정됨)'} · 조회 {post.viewCount}
            </span>
          </div>
          <div className="mt-6 whitespace-pre-wrap leading-8 text-slate-700">{post.content}</div>
          <div className="mt-8 flex items-center border-t border-brand-50 pt-4">
            <LikeButton key={post.id} postId={post.id} liked={post.liked} likeCount={post.likeCount} />
            {me?.id === post.authorId && (
              <div className="ml-auto flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => navigate(`/posts/${post.id}/edit`)}>
                  수정
                </Button>
                <Button variant="danger" size="sm" onClick={onDelete} disabled={deleting}>
                  삭제
                </Button>
              </div>
            )}
          </div>
        </article>

        <CommentSection key={post.id} target="posts" postId={post.id} />

        {nav && (nav.prev || nav.next) && (
          <div className="rounded-2xl border border-brand-100 bg-white px-6">
            {nav.prev && <NavRow label="이전 글" post={nav.prev} />}
            {nav.next && <NavRow label="다음 글" post={nav.next} />}
          </div>
        )}
      </div>

      <aside className="space-y-6 lg:pt-9">
        {nav && nav.authorOthers.length > 0 && (
          <SideCard title={`${nav.author}님의 다른 글`}>
            <ul>
              {nav.authorOthers.map((p) => (
                <li key={p.id} className="border-b border-brand-50 last:border-0">
                  <Link to={`/posts/${p.id}`} className="block truncate py-2.5 text-sm text-slate-900">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </SideCard>
        )}
        <SideCard title="이번 주 인기글">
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
        </SideCard>
        <CtaCard
          title="12개월 적금 수령액 1위"
          desc={best ? `월 30만 원 · 세후 · ${best.name}` : '월 30만 원 기준으로 알려드려요'}
          label="나도 추천 받기"
        >
          {best && <p className="mt-1 text-2xl font-bold">{best.total.toLocaleString('ko-KR')}원</p>}
        </CtaCard>
      </aside>
    </div>
  );
}

function NavRow({ label, post }: { label: string; post: PostLink }) {
  return (
    <Link to={`/posts/${post.id}`} className="flex items-center gap-4 border-b border-brand-50 py-3 text-sm last:border-0">
      <span className="w-14 shrink-0 text-slate-400">{label}</span>
      <span className="truncate text-slate-900">{post.title}</span>
    </Link>
  );
}
