import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../auth/auth-context';
import { AdminBadge } from '../../components/ui/AdminBadge';
import type { MySummary } from '../../types/api';
import type { MyPageContext } from './common';

const MENUS: { to: string; label: string; count?: 'bookmarkCount' | 'postCount' | 'commentCount' }[] = [
  { to: '/me', label: '내 정보' },
  { to: '/me/bookmarks', label: '내 북마크', count: 'bookmarkCount' },
  { to: '/me/posts', label: '내가 쓴 글', count: 'postCount' },
  { to: '/me/comments', label: '내가 쓴 댓글', count: 'commentCount' },
  { to: '/me/accounts', label: '계정 연결' },
];

// 왼쪽 메뉴 + 오른쪽에 각 화면. 글·댓글·북마크를 지우면 각 화면이 reloadSummary()로 개수를 다시 불러옴
export default function MyPageLayout() {
  const { me } = useAuth();
  const [summary, setSummary] = useState<MySummary | null>(null);

  const reloadSummary = useCallback(
    () =>
      api
        .get<MySummary>('/me/summary')
        .then((res) => setSummary(res.data))
        .catch(() => undefined),
    [],
  );

  useEffect(() => {
    reloadSummary();
  }, [reloadSummary]);

  const context: MyPageContext = { summary, reloadSummary };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="h-fit rounded-2xl border border-brand-100 bg-white p-2 lg:p-4">
        {/* 프로필은 넓은 화면에서만 (휴대폰은 메뉴를 한 줄 탭으로) */}
        <div className="hidden items-center gap-3 px-2 pb-4 lg:flex">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            {me?.nickname.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate font-semibold text-slate-900">
              {me?.nickname}
              {me?.role === 'ADMIN' && <AdminBadge />}
            </p>
            <p className="truncate text-xs text-slate-400">{me?.email ?? '이메일 없음'}</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto text-sm lg:flex-col lg:overflow-visible">
          {MENUS.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end
              className={({ isActive }) =>
                `flex shrink-0 gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 ${isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-brand-50'}`
              }
            >
              {m.label}
              {m.count && summary && <span className="ml-auto text-xs text-slate-400">{summary[m.count]}</span>}
            </NavLink>
          ))}
          <NavLink
            to="/me/withdraw"
            className={({ isActive }) =>
              `shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 ${isActive ? 'bg-red-50 text-red-600' : 'text-red-500 hover:bg-red-50'}`
            }
          >
            회원 탈퇴
          </NavLink>
        </nav>
      </aside>

      <div className="min-w-0">
        <Outlet context={context} />
      </div>
    </div>
  );
}
