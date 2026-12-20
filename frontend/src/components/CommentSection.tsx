import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage, errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import type { CommentItem } from '../types/api';
import { AdminBadge } from './ui/AdminBadge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { ErrorMessage } from './ui/States';

type Props = { target: 'posts' | 'info-posts'; postId: string };

export function CommentSection({ target, postId }: Props) {
  const { me } = useAuth();
  const navigate = useNavigate();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    () => api.get<CommentItem[]>(`/${target}/${postId}/comments`).then((res) => setComments(res.data)),
    [target, postId],
  );

  useEffect(() => {
    load().catch((err) => setError(errorMessage(err, '댓글을 불러오지 못했어요')));
  }, [load]);

  // 등록·수정·삭제 공통: 처리 중 버튼 잠그고, 끝나면 목록 다시 불러오기
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      if (errorStatus(err) === 401) navigate('/login');
      else setError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await run(() => api.post(`/${target}/${postId}/comments`, { content: text }))) setText('');
  };

  const startEdit = (c: CommentItem) => {
    setEditingId(c.id);
    setEditText(c.content);
  };

  const saveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (await run(() => api.patch(`/comments/${editingId}`, { content: editText }))) setEditingId(null);
  };

  const remove = async (id: string) => {
    if (!confirm('댓글을 삭제할까요?')) return;
    await run(() => api.delete(`/comments/${id}`));
  };

  return (
    <Card className="mt-6">
      <h2 className="font-bold text-slate-900">댓글 {comments.length}</h2>

      {me ? (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="댓글을 입력하세요" maxLength={1000} />
          <Button type="submit" className="shrink-0" disabled={busy || !text.trim()}>
            등록
          </Button>
        </form>
      ) : (
        <Link to="/login" className="mt-4 block rounded-lg bg-brand-50 px-4 py-3 text-center text-sm text-brand-700">
          로그인하고 댓글 쓰기
        </Link>
      )}

      {error && (
        <div className="mt-3">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}

      <ul className="mt-2 divide-y divide-brand-100">
        {comments.map((c) => (
          <li key={c.id} className="py-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-slate-900">{c.author}</span>
              {c.authorIsAdmin && <AdminBadge />}
              <span className="text-xs text-slate-400">
                {new Date(c.createdAt).toLocaleString('ko-KR')}
                {c.edited && ' (수정됨)'}
              </span>
              {me?.id === c.authorId && editingId !== c.id && (
                <div className="ml-auto flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => startEdit(c)} disabled={busy}>
                    수정
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => remove(c.id)} disabled={busy}>
                    삭제
                  </Button>
                </div>
              )}
            </div>
            {editingId === c.id ? (
              <form onSubmit={saveEdit} className="mt-2 flex gap-2">
                <Input value={editText} onChange={(e) => setEditText(e.target.value)} maxLength={1000} autoFocus />
                <Button type="submit" size="sm" className="shrink-0" disabled={busy || !editText.trim()}>
                  저장
                </Button>
                <Button type="button" variant="secondary" size="sm" className="shrink-0" onClick={() => setEditingId(null)}>
                  취소
                </Button>
              </form>
            ) : (
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{c.content}</p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
