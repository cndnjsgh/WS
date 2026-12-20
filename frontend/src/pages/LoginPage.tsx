import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { Card } from '../components/ui/Card';
import { ErrorMessage } from '../components/ui/States';

export default function LoginPage() {
  const { me, loading } = useAuth();
  const [params] = useSearchParams();
  const cancelled = params.get('error') === 'cancelled';

  if (loading) return null;
  if (me) return <Navigate to="/" replace />;

  return (
    <div className="mx-auto mt-12 max-w-sm">
      <Card className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">WS 시작하기</h1>
        <p className="mt-2 text-sm text-slate-500">소셜 계정으로 간편하게 로그인하세요</p>
        {cancelled && (
          <div className="mt-4">
            <ErrorMessage>로그인이 취소됐어요</ErrorMessage>
          </div>
        )}
        <div className="mt-8 flex flex-col gap-3">
          <a
            href="/api/auth/google"
            className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            구글로 계속하기
          </a>
          <a
            href="/api/auth/kakao"
            className="rounded-lg bg-[#FEE500] px-4 py-3 text-sm font-medium text-[#191919] hover:brightness-95"
          >
            카카오로 계속하기
          </a>
        </div>
      </Card>
    </div>
  );
}
