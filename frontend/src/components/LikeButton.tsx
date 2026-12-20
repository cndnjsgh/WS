import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import type { LikeStatus } from '../types/api';

type Props = { postId: string; liked: boolean; likeCount: number; target?: 'posts' | 'info-posts' };

export function LikeButton({ postId, liked: initLiked, likeCount: initCount, target = 'posts' }: Props) {
  const { me } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(initLiked);
  const [count, setCount] = useState(initCount);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!me) return navigate('/login');
    if (busy) return;
    setBusy(true);
    try {
      const url = `/${target}/${postId}/like`;
      const res = liked ? await api.delete<LikeStatus>(url) : await api.post<LikeStatus>(url);
      setLiked(res.data.liked);
      setCount(Number(res.data.likeCount));
    } catch (err) {
      if (errorStatus(err) === 401) navigate('/login');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
        liked ? 'border-brand-500 bg-brand-500 text-white' : 'border-brand-200 bg-white text-brand-600 hover:bg-brand-50'
      }`}
    >
      {liked ? '♥' : '♡'} {count}
    </button>
  );
}
