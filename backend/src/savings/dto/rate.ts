export const toRate = (v: string | number | null): number | null => (v === null ? null : Number(v));
