import { useAuth } from '../auth/auth-context';

export default function HomePage() {
  const { me } = useAuth();
  return <h1>{me ? `${me.nickname}님, 환영해요` : '환영해요'}</h1>;
}
