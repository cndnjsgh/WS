import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage, errorStatus } from '../api/error-message';
import { CommentSection } from '../components/CommentSection';
import { LikeButton } from '../components/LikeButton';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { InfoPost } from '../types/api';

export default function InfoDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<InfoPost | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<InfoPost>(`/info-posts/${id}`)
      .then((res) => {
        if (!active) return;
        setPost(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorStatus(err) === 404 ? '없는 글이에요' : errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!post) return <Loading />;

  return (
    <div>
      <Card>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Badge>{post.publisher}</Badge>
          <span>{new Date(post.publishedAt).toLocaleDateString('ko-KR')}</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">{post.title}</h1>
        {post.description ? (
          <p className="mt-6 whitespace-pre-wrap leading-7 text-slate-700">{post.description}</p>
        ) : (
          <p className="mt-6 text-sm text-slate-400">요약을 가져오지 못했어요. 원문에서 확인해 주세요.</p>
        )}
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-1 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          금융위원회 원문 보기 ↗
        </a>
        <p className="mt-3 text-xs text-slate-400">출처: 금융위원회 보도자료. 전문과 첨부파일은 원문에서 볼 수 있어요.</p>
        <div className="mt-8 border-t border-brand-100 pt-4">
          <LikeButton key={post.id} target="info-posts" postId={post.id} liked={post.liked} likeCount={post.likeCount} />
        </div>
      </Card>
      <CommentSection key={post.id} target="info-posts" postId={post.id} />
      <Link to="/info" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
        ← 목록으로
      </Link>
    </div>
  );
}
