export function isTaxFree(
  taxFreeUntil: string | null,
  today = new Date(),
): boolean {
  if (!taxFreeUntil) return false;
  const ymd = today.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  return ymd <= taxFreeUntil;
}
