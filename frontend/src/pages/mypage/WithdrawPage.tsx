import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { errorMessage } from '../../api/error-message';
import { Input } from '../../components/ui/Input';
import { ErrorMessage } from '../../components/ui/States';
import type { LinkedAuth } from '../../types/api';
import { PROVIDER_NAME } from './common';

const CONFIRM_TEXT = '탈퇴합니다';

const RESULTS = [
  ['글과 댓글', '남아 있고, 작성자가 "(탈퇴한 회원)"으로 바뀌어요'],
  ['북마크', '모두 삭제돼요'],
  ['닉네임, 이메일', '바로 지워지고 되살릴 수 없어요'],
  ['소셜 계정', '연결이 끊겨요. 같은 계정으로 다시 가입할 수 있어요'],
];

const ERRORS: Record<string, string> = {
  reauth_mismatch: '연결된 계정과 다른 계정으로 확인했어요. 다시 시도해주세요.',
  cancelled: '본인 확인이 취소됐어요.',
  confirm_required: '탈퇴 확인이 만료됐어요. 다시 입력하고 진행해주세요.',
};

export default function WithdrawPage() {
  const [params, setParams] = useSearchParams();
  const [notice] = useState(() => params.get('error'));
  const [auths, setAuths] = useState<LinkedAuth[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (params.has('error')) setParams({}, { replace: true });
    api
      .get<LinkedAuth[]>('/me/auths')
      .then((res) => setAuths(res.data))
      .catch((err) => setError(errorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async (provider: string) => {
    setBusy(true);
    try {
      await api.post('/auth/withdraw-intent', { confirm: text });
      window.location.assign(`/api/auth/${provider.toLowerCase()}?purpose=withdraw`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const providers = auths.map((a) => a.provider).filter((p) => p !== 'NAVER');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">회원 탈퇴</h1>
      {notice && <ErrorMessage>{ERRORS[notice] ?? '탈퇴하지 못했어요. 다시 시도해주세요.'}</ErrorMessage>}
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <section className="rounded-2xl border border-brand-100 bg-white p-6">
        <p className="mb-2 font-semibold text-slate-900">탈퇴하면 이렇게 돼요</p>
        <ul>
          {RESULTS.map(([k, v]) => (
            <li key={k} className="flex gap-4 border-b border-brand-50 py-3 text-sm last:border-0">
              <span className="w-28 shrink-0 text-slate-400">{k}</span>
              <span className="text-slate-700">{v}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-brand-100 bg-white p-6">
        <p className="text-sm text-slate-700">
          계속하려면 아래에 <b className="font-semibold">{CONFIRM_TEXT}</b>를 입력하세요
        </p>
        <Input className="mt-3" value={text} onChange={(e) => setText(e.target.value)} placeholder={CONFIRM_TEXT} />
        <p className="mt-4 text-xs text-slate-400">본인 확인을 위해 연결된 소셜 계정으로 로그인을 한 번 더 거쳐요</p>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {providers.map((p) => (
            <button
              key={p}
              type="button"
              disabled={busy || text !== CONFIRM_TEXT}
              onClick={() => start(p)}
              className="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {PROVIDER_NAME[p]}로 확인하고 탈퇴
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
