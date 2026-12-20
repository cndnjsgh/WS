import { Badge } from './ui/Badge';

// 비과세·정부 매칭 배지 (적금 추천 카드, 적금 비교, 상세에서 같이 사용)
export function SavingsBadges({ taxFree, govMatching }: { taxFree: boolean; govMatching: boolean }) {
  return (
    <>
      {taxFree && <Badge>비과세</Badge>}
      {govMatching && <Badge tone="amber">정부 매칭 별도</Badge>}
    </>
  );
}
