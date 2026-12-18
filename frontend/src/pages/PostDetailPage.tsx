import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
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

  const remove = async () => {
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

  if (error) return <p>{error}</p>;
  if (!post) return null;

  const isOwner = me?.id === post.authorId;

  return (
    <article>
      <h1>{post.title}</h1>
      <p>
        {post.author} · {new Date(post.createdAt).toLocaleString('ko-KR')}
        {post.updatedAt && ' (수정됨)'} · 좋아요 {post.likeCount}
      </p>
      <div style={{ whiteSpace: 'pre-wrap' }}>{post.content}</div>
      {isOwner && (
        <div>
          <Link to={`/posts/${post.id}/edit`}>수정</Link>
          <button type="button" onClick={remove} disabled={deleting}>
            삭제
          </button>
        </div>
      )}
      <Link to="/posts">목록으로</Link>
    </article>
  );
}
