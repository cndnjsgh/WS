import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { AdminBadge } from './ui/AdminBadge';
import { Button } from './ui/Button';

const menus: { to: string; label: string }[] = [
  { to: '/recommend', label: '적금 추천' },
  { to: '/posts', label: '게시판' },
  { to: '/savings', label: '적금' },
  { to: '/info', label: '뉴스' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
  }`;

export function Header() {
  const { me, loading, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
      {/* 휴대폰: 1줄 로고·계정, 2줄 메뉴(옆으로 밀기) / md 이상: 한 줄 */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 md:h-16 md:flex-nowrap">
        <Link to="/" className="py-3 text-xl font-extrabold tracking-tight text-brand-600 md:py-0">
          WS
        </Link>
        <nav className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 pb-2 md:order-none md:mx-0 md:w-auto md:px-0 md:pb-0">
          {menus.map((m) => (
            <NavLink key={m.to} to={m.to} className={linkClass}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {!loading &&
            (me ? (
              <>
                {/* 좁은 화면에서는 마이페이지 메뉴로 대신 */}
                <NavLink to="/me/bookmarks" className={(p) => `hidden sm:inline-flex ${linkClass(p)}`}>
                  내 북마크
                </NavLink>
                <NavLink to="/me" end className={linkClass} title="마이페이지">
                  <span className="flex items-center gap-1.5">
                    <span className="hidden sm:inline">{me.nickname}님</span>
                    <span className="sm:hidden">MY</span>
                    {me.role === 'ADMIN' && <AdminBadge />}
                  </span>
                </NavLink>
                <Button variant="ghost" onClick={onLogout}>
                  로그아웃
                </Button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
              >
                로그인
              </Link>
            ))}
        </div>
      </div>
    </header>
  );
}
