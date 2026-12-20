// NUMERIC은 DB에서 문자열로 오므로 숫자로 (NULL은 그대로)
export const toRate = (v: string | number | null): number | null => (v === null ? null : Number(v));
