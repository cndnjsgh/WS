import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { Badge } from '../components/ui/Badge';
import { Empty, ErrorMessage, Loading } from '../components/ui/States';
import type { BookmarkItem } from '../types/api';

export default function MyBookmarksPage() {
  const [items, setItems] = useState<BookmarkItem[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<BookmarkItem[]>('/me/bookmarks')
      .then((res) => {
        if (active) setItems(res.data);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, '북마크를 불러오지 못했어요'));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">내 북마크</h1>
      {error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : !items ? (
        <Loading />
      ) : items.length === 0 ? (
        <Empty>
          아직 북마크한 적금이 없어요.{' '}
          <Link to="/savings" className="text-brand-600 hover:underline">
            적금 보러 가기
          </Link>
        </Empty>
      ) : (
        <div className="space-y-3">
          {items.map((b) => (
            <Link
              key={b.productId}
              to={`/savings/${b.productId}`}
              className={`flex items-center justify-between rounded-2xl border border-brand-100 bg-white p-5 ${b.isActive ? '' : 'opacity-60'}`}
            >
              <div>
                <p className="text-xs text-slate-500">{b.bankName}</p>
                <p className="font-semibold text-slate-900">{b.name}</p>
              </div>
              {!b.isActive && <Badge tone="gray">판매 종료</Badge>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
