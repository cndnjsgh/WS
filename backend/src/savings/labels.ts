// 고를 수 있는 적금 기간(개월). 추천·비교 목록·비슷한 적금이 같이 씀
export const SAVE_TERMS = [1, 3, 6, 12, 18, 24, 36]; // 18개월은 군적금(육군·해병 복무기간)

export const RSRV_TYPE: Record<string, string> = { S: '정액적립식', F: '자유적립식' };
export const INTR_RATE_TYPE: Record<string, string> = { S: '단리', M: '복리' };
export const JOIN_DENY: Record<number, string> = { 1: '제한없음', 2: '서민전용', 3: '일부제한' };
