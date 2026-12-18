import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import type { Page, PostListItem } from '../types/api';

export default function PostListPage() {
  const { me } = useAuth();
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Page<PostListItem> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get<Page<PostListItem>>('/posts', { params: { sort, page } })
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, '목록을 불러오지 못했어요'));
      });
    return () => {
      active = false;
    };
  }, [sort, page]);

  const changeSort = (next: 'latest' | 'popular') => setParams({ sort: next, page: '1' });
  const changePage = (next: number) => setParams({ sort, page: String(next) });

  return (
    <div>
      <h1>게시판</h1>
      <div>
        <button type="button" onClick={() => changeSort('latest')} disabled={sort === 'latest'}>
          최신순
        </button>
        <button type="button" onClick={() => changeSort('popular')} disabled={sort === 'popular'}>
          추천순
        </button>
        {me && <Link to="/posts/new">글쓰기</Link>}
      </div>

      {error && <p>{error}</p>}

      {data && (
        <>
          {data.items.length === 0 ? (
            <p>아직 글이 없어요</p>
          ) : (
            <ul>
              {data.items.map((post) => (
                <li key={post.id}>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                  <span> · {post.author}</span>
                  <span> · {post.liked ? '♥' : '♡'} {post.likeCount}</span>
                  <span> · {new Date(post.createdAt).toLocaleDateString('ko-KR')}</span>
                </li>
              ))}
            </ul>
          )}

          <nav>
            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" onClick={() => changePage(n)} disabled={n === page}>
                {n}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
