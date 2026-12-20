// 오늘 가입하면 비과세인지 (tax_free_until 날짜가 오늘 이후)
export function isTaxFree(taxFreeUntil: string | null, today = new Date()): boolean {
  if (!taxFreeUntil) return false;
  const ymd = today.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }); // YYYY-MM-DD (한국 날짜)
  return ymd <= taxFreeUntil;
}
