import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { IdResponse, PostDetail } from '../types/api';
import { postErrorMessage } from './post-errors';

export default function PostFormPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const navigate = useNavigate();
  const isEdit = id !== undefined;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loaded, setLoaded] = useState(!isEdit);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    api
      .get<PostDetail>(`/posts/${id}`)
      .then((res) => {
        if (!active) return;
        if (res.data.authorId !== me?.id) {
          setError('권한이 없어요');
          return;
        }
        setTitle(res.data.title);
        setContent(res.data.content);
        setLoaded(true);
      })
      .catch((err) => {
        if (active) setError(postErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id, isEdit, me?.id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isEdit) {
        await api.patch(`/posts/${id}`, { title, content });
        navigate(`/posts/${id}`, { replace: true });
      } else {
        const { data } = await api.post<IdResponse>('/posts', { title, content });
        navigate(`/posts/${data.id}`, { replace: true });
      }
    } catch (err) {
      if (errorStatus(err) === 401) return navigate('/login');
      setError(postErrorMessage(err));
      setBusy(false);
    }
  };

  if (!loaded) return error ? <ErrorMessage>{error}</ErrorMessage> : <Loading />;

  return (
    <Card>
      <h1 className="mb-4 text-xl font-bold text-slate-900">{isEdit ? '글 수정' : '글쓰기'}</h1>
      <form onSubmit={submit} className="space-y-4">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" maxLength={255} />
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="내용을 입력하세요"
          maxLength={10000}
          rows={14}
        />
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            취소
          </Button>
          <Button type="submit" disabled={busy || !title.trim() || !content.trim()}>
            {busy ? '저장 중...' : '저장'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
