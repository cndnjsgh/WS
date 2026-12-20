import { Badge } from './ui/Badge';

export function SavingsBadges({ taxFree, govMatching }: { taxFree: boolean; govMatching: boolean }) {
  return (
    <>
      {taxFree && <Badge>비과세</Badge>}
      {govMatching && <Badge tone="amber">정부 매칭 별도</Badge>}
    </>
  );
}
