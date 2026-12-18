import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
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
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);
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
      setSubmitting(false);
    }
  };

  if (!loaded) return error ? <p>{error}</p> : null;

  return (
    <form onSubmit={submit}>
      <h1>{isEdit ? '글 수정' : '글쓰기'}</h1>
      <div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" maxLength={255} />
      </div>
      <div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="내용"
          maxLength={10000}
          rows={15}
        />
      </div>
      <button type="submit" disabled={submitting || !title.trim() || !content.trim()}>
        {isEdit ? '수정' : '등록'}
      </button>
      {error && <p>{error}</p>}
    </form>
  );
}
