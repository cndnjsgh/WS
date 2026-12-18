import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

export default function LoginPage() {
  const { me, loading } = useAuth();
  const [params] = useSearchParams();

  if (loading) return null;
  if (me) return <Navigate to="/" replace />;

  return (
    <div>
      <h1>로그인</h1>
      {params.get('error') === 'cancelled' && <p>로그인이 취소됐어요</p>}
      <a href="/api/auth/google">구글로 계속하기</a>
    </div>
  );
}
