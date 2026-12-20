import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { errorMessage, errorStatus } from '../api/error-message';
import { useAuth } from '../auth/auth-context';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorMessage, Loading } from '../components/ui/States';
import type { SavingsDetail } from '../types/api';

const dot = (d: string) => d.replace(/-/g, '.');

export default function SavingsDetailPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<SavingsDetail | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get<SavingsDetail>(`/savings/${id}`)
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(errorStatus(err) === 404 ? '없는 상품이에요' : errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id]);

  const toggleBookmark = async () => {
    if (!product) return;
    if (!me) return navigate('/login');
    setBusy(true);
    try {
      if (product.bookmarked) await api.delete(`/savings/${product.id}/bookmark`);
      else await api.post(`/savings/${product.id}/bookmark`);
      setProduct({ ...product, bookmarked: !product.bookmarked });
    } catch (err) {
      if (errorStatus(err) === 401) navigate('/login');
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!product) return <Loading />;

  return (
    <div>
      <Card>
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">{product.bankName}</span>
              {!product.isActive && <Badge tone="gray">판매 종료</Badge>}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{product.name}</h1>
          </div>
          <Button variant={product.bookmarked ? 'primary' : 'secondary'} onClick={toggleBookmark} disabled={busy}>
            {product.bookmarked ? '★ 북마크됨' : '☆ 북마크'}
          </Button>
        </div>

        <h2 className="mt-8 mb-3 font-semibold text-slate-900">기간·유형별 금리</h2>
        <div className="overflow-x-auto rounded-xl border border-brand-100">
          <table className="w-full text-sm">
            <thead className="bg-brand-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 text-left font-medium">기간</th>
                <th className="px-4 py-2 text-left font-medium">적립 방식</th>
                <th className="px-4 py-2 text-left font-medium">이자 방식</th>
                <th className="px-4 py-2 text-right font-medium">기본 금리</th>
                <th className="px-4 py-2 text-right font-medium">최고 금리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 bg-white">
              {product.options.map((o, i) => (
                <tr key={i}>
                  <td className="px-4 py-2">{o.saveTerm}개월</td>
                  <td className="px-4 py-2">{o.rsrvTypeName}</td>
                  <td className="px-4 py-2">{o.intrRateTypeName}</td>
                  <td className="px-4 py-2 text-right">{o.baseRate === null ? '-' : `${o.baseRate}%`}</td>
                  <td className="px-4 py-2 text-right font-semibold text-brand-600">
                    {o.maxRate === null ? '-' : `${o.maxRate}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-8 space-y-4 text-sm">
          <Info label="우대 조건">{product.preferentialCondition}</Info>
          <Info label="가입 방법">{product.signupWay?.split(',').join(' · ')}</Info>
          <Info label="가입 대상">
            {product.signupEligibility}
            {product.signupMember && ` · ${product.signupMember}`}
          </Info>
          <Info label="최고 한도">{product.maxLimit === null ? '제한 없음' : `${product.maxLimit.toLocaleString('ko-KR')}원`}</Info>
          <Info label="공시 기간">
            {dot(product.startDay)} ~ {product.endDay ? dot(product.endDay) : '미정'}
          </Info>
        </dl>
      </Card>
      <Link to="/savings" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
        ← 목록으로
      </Link>
    </div>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[96px_1fr]">
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="whitespace-pre-wrap text-slate-800">{children || '-'}</dd>
    </div>
  );
}
