import type { MySummary } from '../../types/api';

// 마이페이지 화면들이 같이 쓰는 것
export type MyPageContext = { summary: MySummary | null; reloadSummary: () => Promise<void> };

export const PROVIDER_NAME = { GOOGLE: '구글', KAKAO: '카카오', NAVER: '네이버' } as const;

export const dateText = (d: string) => new Date(d).toLocaleDateString('ko-KR');
