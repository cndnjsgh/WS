import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { AdminBadge } from '../components/ui/AdminBadge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { LinkedAuth } from '../types/api';

const PROVIDERS = [
  { key: 'GOOGLE', path: 'google', label: '구글' },
  { key: 'KAKAO', path: 'kakao', label: '카카오' },
] as const;

// 소셜 콜백이 돌려보낸 ?error=, ?linked= 를 안내 문구로
const ERRORS: Record<string, string> = {
  already_linked: '이미 다른 회원에 연결된 소셜 계정이에요',
  provider_exists: '같은 종류의 소셜 계정이 이미 연결돼 있어요',
  reauth_mismatch: '지금 로그인한 계정에 연결된 소셜 계정으로 다시 로그인해야 탈퇴할 수 있어요',
  cancelled: '소셜 로그인이 취소됐어요',
};
const LINKED: Record<string, string> = { google: '구글 계정을 연결했어요', kakao: '카카오 계정을 연결했어요' };

// 소셜 화면으로 가기 직전에 토큰을 갱신해 둬야 콜백에서 로그인이 유지됨 (access 토큰 15분)
async function goSocial(path: string, purpose: 'link' | 'withdraw') {
  await api.get('/auth/me');
  window.location.href = `/api/auth/${path}?purpose=${purpose}`;
}

export default function MyPage() {
  const { me } = useAuth();
  const [params, setParams] = useSearchParams();
  const [notice] = useState(() => {
    const error = params.get('error');
    const linked = params.get('linked');
    if (error) return { ok: false, text: ERRORS[error] ?? '요청을 처리하지 못했어요' };
    if (linked) return { ok: true, text: LINKED[linked] ?? '계정을 연결했어요' };
    return null;
  });
  const [auths, setAuths] = useState<LinkedAuth[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const load = () => api.get<LinkedAuth[]>('/me/auths').then((res) => setAuths(res.data));

  useEffect(() => {
    // 안내 문구는 한 번만 보여주고 주소에서는 지우기 (새로고침해도 다시 안 뜨게)
    if (params.has('error') || params.has('linked')) setParams({}, { replace: true });
    load().catch((err) => setError(errorMessage(err, '연결된 계정을 불러오지 못했어요')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unlink = async (path: string, label: string) => {
    if (!confirm(`${label} 계정 연결을 해제할까요?`)) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(`/me/auths/${path}`);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const start = async (path: string, purpose: 'link' | 'withdraw') => {
    setBusy(true);
    try {
      await goSocial(path, purpose);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  if (!me) return null;
  const linkedCount = auths?.length ?? 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">마이페이지</h1>

      {notice &&
        (notice.ok ? (
          <p className="rounded-lg bg-brand-100 px-4 py-3 text-sm text-brand-700">{notice.text}</p>
        ) : (
          <ErrorMessage>{notice.text}</ErrorMessage>
        ))}
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <Card>
        <h2 className="font-semibold text-slate-900">내 정보</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="grid grid-cols-[80px_1fr] items-center">
            <dt className="text-slate-500">닉네임</dt>
            <dd className="flex items-center gap-1.5 font-medium text-slate-900">
              {me.nickname}
              {me.role === 'ADMIN' && <AdminBadge />}
            </dd>
          </div>
          <div className="grid grid-cols-[80px_1fr]">
            <dt className="text-slate-500">이메일</dt>
            <dd className="text-slate-800">{me.email ?? '등록된 이메일 없음'}</dd>
          </div>
        </dl>
        <Link to="/me/bookmarks" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
          내 북마크 보기 →
        </Link>
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900">연결된 계정</h2>
        <p className="mt-1 text-xs text-slate-400">연결한 소셜 계정 어느 것으로도 로그인할 수 있어요</p>
        {!auths ? (
          <Loading />
        ) : (
          <ul className="mt-4 divide-y divide-brand-100">
            {PROVIDERS.map((p) => {
              const linked = auths.find((a) => a.provider === p.key);
              return (
                <li key={p.key} className="flex items-center gap-3 py-3">
                  <span className="w-14 font-medium text-slate-900">{p.label}</span>
                  <span className="flex-1 text-sm text-slate-500">
                    {linked ? `${new Date(linked.linkedAt).toLocaleDateString('ko-KR')} 연결됨` : '연결 안 됨'}
                  </span>
                  {linked ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy || linkedCount < 2}
                      title={linkedCount < 2 ? '마지막 로그인 수단은 해제할 수 없어요' : undefined}
                      onClick={() => unlink(p.path, p.label)}
                    >
                      해제
                    </Button>
                  ) : (
                    <Button size="sm" disabled={busy} onClick={() => start(p.path, 'link')}>
                      연결
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="text-right">
        <button type="button" onClick={() => setOpen(true)} className="text-xs text-slate-400 hover:text-red-600 hover:underline">
          회원 탈퇴
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 px-4">
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-bold text-slate-900">정말 탈퇴할까요?</h2>
            <p className="mt-2 text-sm text-slate-500">탈퇴해도 글과 댓글은 (탈퇴한 회원)으로 남아요. 북마크는 삭제돼요.</p>
            <p className="mt-2 text-sm text-slate-500">
              본인 확인을 위해 연결된 소셜 계정으로 한 번 더 로그인해야 해요. 아래에 <b>탈퇴합니다</b>를 입력하세요.
            </p>
            <Input
              className="mt-4"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="탈퇴합니다"
            />
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setOpen(false);
                  setConfirmText('');
                }}
              >
                취소
              </Button>
              {PROVIDERS.filter((p) => auths?.some((a) => a.provider === p.key)).map((p) => (
                <Button
                  key={p.key}
                  variant="danger"
                  disabled={busy || confirmText !== '탈퇴합니다'}
                  onClick={() => start(p.path, 'withdraw')}
                >
                  {p.label}로 확인하고 탈퇴
                </Button>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
