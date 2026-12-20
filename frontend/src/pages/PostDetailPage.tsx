import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { CommentSection } from '../components/CommentSection';
import { LikeButton } from '../components/LikeButton';
import { AdminBadge } from '../components/ui/AdminBadge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { PostDetail } from '../types/api';
import { postErrorMessage } from './post-errors';

export default function PostDetailPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get<PostDetail>(`/posts/${id}`)
      .then((res) => {
        if (!active) return;
        setPost(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(postErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id]);

  const onDelete = async () => {
    if (!post || !confirm('글을 삭제할까요?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post.id}`);
      navigate('/posts', { replace: true });
    } catch (err) {
      if (errorStatus(err) === 401) return navigate('/login');
      setError(postErrorMessage(err));
      setDeleting(false);
    }
  };

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!post) return <Loading />;

  return (
    <div>
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">{post.title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-1 text-sm text-slate-500">
          {post.author}
          {post.authorIsAdmin && <AdminBadge />}
          <span>
            · {new Date(post.createdAt).toLocaleString('ko-KR')}
            {post.updatedAt && ' (수정됨)'}
          </span>
        </p>
        <div className="mt-6 whitespace-pre-wrap leading-7 text-slate-800">{post.content}</div>
        <div className="mt-8 flex items-center justify-between border-t border-brand-100 pt-4">
          <LikeButton key={post.id} postId={post.id} liked={post.liked} likeCount={post.likeCount} />
          {me?.id === post.authorId && (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => navigate(`/posts/${post.id}/edit`)}>
                수정
              </Button>
              <Button variant="danger" onClick={onDelete} disabled={deleting}>
                삭제
              </Button>
            </div>
          )}
        </div>
      </Card>
      <CommentSection key={post.id} target="posts" postId={post.id} />
      <Link to="/posts" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
        ← 목록으로
      </Link>
    </div>
  );
}
