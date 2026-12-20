import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ErrorMessage } from '../components/ui/States';

export default function SignupPage() {
  const navigate = useNavigate();
  const { reload } = useAuth();
  const [nickname, setNickname] = useState('');
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const check = async () => {
    setError('');
    try {
      const { data } = await api.get<{ available: boolean }>('/users/nickname-available', {
        params: { nickname },
      });
      setAvailable(data.available);
    } catch (err) {
      setAvailable(null);
      setError(errorMessage(err, '잠시 후 다시 시도해주세요'));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/auth/signup', { nickname });
      await reload();
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err, '잠시 후 다시 시도해주세요'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-12 max-w-sm">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">닉네임 정하기</h1>
        <p className="mt-2 text-sm text-slate-500">게시판에 보일 이름이에요. 한글, 영문, 숫자, _로 2~20자</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div className="flex gap-2">
            <Input
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setAvailable(null);
              }}
              placeholder="닉네임"
              maxLength={20}
            />
            <Button type="button" variant="secondary" className="shrink-0" onClick={check} disabled={nickname.length < 2}>
              중복 확인
            </Button>
          </div>
          {available === true && <p className="text-sm text-brand-600">사용할 수 있는 닉네임이에요</p>}
          {available === false && <p className="text-sm text-red-600">이미 사용 중인 닉네임이에요</p>}
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <Button type="submit" className="w-full" disabled={available !== true || busy}>
            {busy ? '가입 중...' : '가입하기'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
