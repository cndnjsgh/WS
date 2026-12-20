import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { errorMessage } from '../../api/error-message';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/States';
import type { LinkedAuth } from '../../types/api';
import { PROVIDER_NAME, dateText } from './common';

const PROVIDERS = ['GOOGLE', 'KAKAO'] as const;

// 소셜 콜백이 돌려보낸 ?error=를 안내 문구로
const ERRORS: Record<string, string> = {
  already_linked: '이미 다른 회원에게 연결된 계정이에요.',
  provider_exists: '이미 같은 종류의 계정이 연결돼 있어요.',
  cancelled: '소셜 로그인이 취소됐어요.',
};

export default function MyAccountsPage() {
  const [params, setParams] = useSearchParams();
  // 안내는 처음 들어왔을 때 한 번만 읽고, 주소에서는 지워서 새로고침해도 다시 안 뜨게
  const [notice] = useState(() => ({ linked: params.get('linked'), error: params.get('error') }));
  const [auths, setAuths] = useState<LinkedAuth[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api
        .get<LinkedAuth[]>('/me/auths')
        .then((res) => setAuths(res.data))
        .catch((err) => setError(errorMessage(err, '연결된 계정을 불러오지 못했어요'))),
    [],
  );

  useEffect(() => {
    if (params.has('linked') || params.has('error')) setParams({}, { replace: true });
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // access 토큰이 만료돼 있으면 여기서 갱신한 뒤 이동 (콜백에서 로그인이 유지되도록)
  const connect = async (provider: string) => {
    setBusy(true);
    try {
      await api.get('/auth/me');
      window.location.assign(`/api/auth/${provider.toLowerCase()}?purpose=link`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const disconnect = async (provider: (typeof PROVIDERS)[number]) => {
    if (!confirm(`${PROVIDER_NAME[provider]} 연결을 해제할까요?`)) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(`/me/auths/${provider.toLowerCase()}`);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">계정 연결</h1>

      {notice.linked && (
        <p className="rounded-xl bg-brand-100 px-4 py-3 text-sm text-brand-700">
          {notice.linked === 'kakao' ? '카카오' : '구글'} 계정이 연결됐어요. 이제 이 계정으로도 로그인할 수 있어요.
        </p>
      )}
      {notice.error && <ErrorMessage>{ERRORS[notice.error] ?? '연결하지 못했어요. 다시 시도해주세요.'}</ErrorMessage>}
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <ul className="rounded-2xl border border-brand-100 bg-white px-6">
        {PROVIDERS.map((p) => {
          const a = auths.find((x) => x.provider === p);
          return (
            <li key={p} className="flex items-center gap-4 border-b border-brand-50 py-4 last:border-0">
              <span
                className={`flex size-9 items-center justify-center rounded-lg text-sm ${
                  p === 'KAKAO' ? 'bg-[#FEE500] text-[#191919]' : 'border border-slate-200 text-slate-600'
                }`}
              >
                {p === 'KAKAO' ? 'K' : 'G'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-slate-900">{PROVIDER_NAME[p]}</p>
                <p className="text-xs text-slate-400">
                  {a
                    ? `${dateText(a.linkedAt)} 연결${a.lastLoginAt ? ` · 마지막 로그인 ${dateText(a.lastLoginAt)}` : ''}`
                    : '연결 안 됨'}
                </p>
              </div>
              {a ? (
                <Button variant="secondary" size="sm" disabled={busy || auths.length <= 1} onClick={() => disconnect(p)}>
                  해제
                </Button>
              ) : (
                <Button size="sm" disabled={busy} onClick={() => connect(p)}>
                  연결하기
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-slate-400">로그인 방법이 하나만 남으면 해제 버튼이 꺼져요. 로그인할 방법이 없어지지 않게 하려는 거예요.</p>
    </div>
  );
}
