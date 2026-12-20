import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';
import { SideCard } from '../../components/SideCard';
import { Badge } from '../../components/ui/Badge';
import type { BookmarkItem, LinkedAuth } from '../../types/api';
import { PROVIDER_NAME, dateText, type MyPageContext } from './common';

// 활동 요약 3칸, 연결된 계정, 최근 북마크
export default function MyInfoPage() {
  const { summary } = useOutletContext<MyPageContext>();
  const [auths, setAuths] = useState<LinkedAuth[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    api
      .get<LinkedAuth[]>('/me/auths')
      .then((res) => setAuths(res.data))
      .catch(() => setAuths([]));
    api
      .get<BookmarkItem[]>('/me/bookmarks')
      .then((res) => setBookmarks(res.data.slice(0, 3)))
      .catch(() => setBookmarks([]));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">내 정보</h1>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Stat label="북마크한 적금" value={summary?.bookmarkCount} unit="개" />
        <Stat label="내가 쓴 글" value={summary?.postCount} unit="개" />
        <Stat label="받은 좋아요" value={summary?.receivedLikes} unit="개" />
      </div>

      <SideCard title="연결된 계정" moreTo="/me/accounts" moreLabel="관리">
        <ul>
          {(['GOOGLE', 'KAKAO'] as const).map((p) => {
            const a = auths.find((x) => x.provider === p);
            return (
              <li key={p} className="flex items-center border-b border-brand-50 py-3 text-sm last:border-0">
                <span className="text-slate-700">{PROVIDER_NAME[p]}</span>
                <span className="ml-auto text-xs text-slate-400">{a ? `연결됨 · ${dateText(a.linkedAt)}` : '연결 안 됨'}</span>
              </li>
            );
          })}
        </ul>
      </SideCard>

      <SideCard title="최근 북마크" moreTo="/me/bookmarks" moreLabel="전체">
        {bookmarks.length === 0 ? (
          <p className="text-sm text-slate-400">아직 북마크한 적금이 없어요</p>
        ) : (
          <ul>
            {bookmarks.map((b) => (
              <li key={b.productId} className={`border-b border-brand-50 last:border-0 ${b.isActive ? '' : 'opacity-50'}`}>
                <Link to={`/savings/${b.productId}`} className="flex items-center gap-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">{b.bankName}</p>
                    <p className="truncate text-sm text-slate-900">{b.name}</p>
                  </div>
                  {b.isActive ? (
                    <span className="text-sm text-brand-600">{b.topRate === null ? '-' : `${b.topRate.toFixed(2)}%`}</span>
                  ) : (
                    <Badge tone="gray">판매 종료</Badge>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SideCard>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value?: number; unit: string }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-3 sm:p-5">
      <p className="text-xs text-slate-400 sm:text-sm">{label}</p>
      <p className="mt-1 text-xl font-bold text-brand-600 sm:text-2xl">{value === undefined ? '-' : `${value}${unit}`}</p>
    </div>
  );
}
