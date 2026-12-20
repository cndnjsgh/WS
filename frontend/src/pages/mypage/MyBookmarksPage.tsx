import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';
import { errorMessage } from '../../api/error-message';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Empty, ErrorMessage, Loading } from '../../components/ui/States';
import type { BookmarkItem } from '../../types/api';
import { dateText, type MyPageContext } from './common';

export default function MyBookmarksPage() {
  const { reloadSummary } = useOutletContext<MyPageContext>();
  const [items, setItems] = useState<BookmarkItem[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<BookmarkItem[]>('/me/bookmarks')
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorMessage(err, '북마크를 불러오지 못했어요')));
  }, []);

  const remove = async (productId: number) => {
    try {
      await api.delete(`/savings/${productId}/bookmark`);
      setItems((list) => list && list.filter((b) => b.productId !== productId));
      reloadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-slate-900">내 북마크</h1>
        {items && <p className="text-sm text-slate-400">{items.length}개 · 최근 북마크순</p>}
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!items ? (
        !error && <Loading />
      ) : items.length === 0 ? (
        <Empty>
          아직 북마크한 적금이 없어요.{' '}
          <Link to="/savings" className="text-brand-600 hover:underline">
            적금 보러 가기
          </Link>
        </Empty>
      ) : (
        <ul className="rounded-2xl border border-brand-100 bg-white px-6">
          {items.map((b) => (
            <li
              key={b.productId}
              className={`flex items-center gap-4 border-b border-brand-50 py-4 last:border-0 ${b.isActive ? '' : 'opacity-60'}`}
            >
              <Link to={`/savings/${b.productId}`} className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  {b.bankName}
                  {!b.isActive && <Badge tone="gray">판매 종료</Badge>}
                </p>
                <p className="truncate text-slate-900">{b.name}</p>
                <p className="text-xs text-slate-400">{dateText(b.bookmarkedAt)} 북마크</p>
              </Link>
              <div className="text-right">
                <p className="text-xs text-slate-400">12개월 최고</p>
                <p className="font-semibold text-brand-600">
                  {b.isActive && b.topRate !== null ? `${b.topRate.toFixed(2)}%` : '-'}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => remove(b.productId)}>
                해제
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-400">판매가 끝난 적금은 비교 목록에서는 빠지지만, 북마크에는 남아 있어요.</p>
    </div>
  );
}
