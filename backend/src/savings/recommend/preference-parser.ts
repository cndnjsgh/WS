export type PreferenceItem = { name: string; rate: number };

const RATE = /(\d+(?:\.\d+)?)\s*%\s*p?/i;

export function parsePreferences(text: string | null | undefined): PreferenceItem[] {
  if (!text) return [];
  // 줄바꿈, ①②, "1. " "2) " 같은 번호에서 나누기
  const parts = text.replace(/\r/g, '').split(/\n|(?=[①-⑳])|(?=(?:^|\s)\d{1,2}[.)]\s)/);

  const items: PreferenceItem[] = [];
  for (const part of parts) {
    if (/최고|최대|합계|총\s?우대/.test(part)) continue; // "최고 우대금리 연 1.0%p" 같은 요약 줄은 건너뛰기
    const m = part.match(RATE);
    if (!m || m.index === undefined) continue;
    const rate = Number(m[1]);
    if (!(rate > 0 && rate <= 5)) continue;

    let name = part
      .slice(0, m.index)
      .replace(/^[\s\-*·•①-⑳\d.)]+/, '')
      .replace(/[\s:：]*(연|년)?\s*$/, '')
      .replace(/\s*(시|경우)\s*$/, '')
      .trim();
    if (name.length < 2) name = `우대조건 ${items.length + 1}`;
    if (name.length > 20) name = `${name.slice(0, 19)}…`;
    items.push({ name, rate });
  }
  return items;
}
