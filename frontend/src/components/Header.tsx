import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

export default function Header() {
  const { me, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header>
      <Link to="/">WS</Link>
      <Link to="/posts">게시판</Link>
      {!loading &&
        (me ? (
          <>
            <span>{me.nickname}</span>
            <button type="button" onClick={handleLogout}>
              로그아웃
            </button>
          </>
        ) : (
          <Link to="/login">로그인</Link>
        ))}
    </header>
  );
}
