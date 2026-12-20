import { Link } from 'react-router-dom';

// 없는 주소로 들어왔을 때
export default function NotFoundPage() {
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <p className="text-6xl font-extrabold text-brand-200">404</p>
      <h1 className="mt-4 text-xl font-bold text-slate-900">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-sm text-slate-500">주소가 바뀌었거나 없는 페이지예요.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link to="/" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          홈으로
        </Link>
        <Link to="/recommend" className="rounded-lg border border-brand-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
          적금 추천 받기
        </Link>
      </div>
    </div>
  );
}
