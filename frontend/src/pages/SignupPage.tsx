import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { useAuth } from '../auth/auth-context';

export default function SignupPage() {
  const { reload } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [available, setAvailable] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const changeNickname = (value: string) => {
    setNickname(value);
    setAvailable(null);
    setMessage('');
  };

  const checkNickname = async () => {
    try {
      const { data } = await api.get<{ available: boolean }>('/users/nickname-available', {
        params: { nickname },
      });
      setAvailable(data.available);
      setMessage(data.available ? '사용할 수 있는 닉네임이에요' : '이미 사용 중인 닉네임이에요');
    } catch (err) {
      setAvailable(null);
      setMessage(errorMessage(err));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/auth/signup', { nickname });
      await reload();
      navigate('/', { replace: true });
    } catch (err) {
      setMessage(errorMessage(err, '가입에 실패했어요'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h1>가입</h1>
      <input
        value={nickname}
        onChange={(e) => changeNickname(e.target.value)}
        placeholder="닉네임 (2~20자)"
        maxLength={20}
      />
      <button type="button" onClick={checkNickname} disabled={!nickname}>
        중복 확인
      </button>
      <button type="submit" disabled={available !== true || submitting}>
        가입
      </button>
      {message && <p>{message}</p>}
    </form>
  );
}
