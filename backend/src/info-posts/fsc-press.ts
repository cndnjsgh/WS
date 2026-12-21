export const FSC_ORIGIN = 'https://www.fsc.go.kr';
export const FSC_PRESS_LIST_URL = `${FSC_ORIGIN}/no010101`;
export const FSC_PUBLISHER = '금융위원회';

export type FscPressItem = {
  id: string;
  title: string;
  department: string | null;
  date: string;
};

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  middot: '·',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  bull: '•',
  rarr: '→',
  larr: '←',
  times: '×',
  sim: '∼',
};

export function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m);
}

export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>|<\/(p|div|li|tr|td)>/gi, ' ')
      .replace(/<[^>]*>/g, ''),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

export function parsePressList(html: string): FscPressItem[] {
  const items: FscPressItem[] = [];
  for (const li of html.split(/<li[\s>]/).slice(1)) {
    const link = li.match(
      /<a\s+href="\/no010101\/(\d+)[^"]*"[^>]*\btitle="([^"]*)"/,
    );
    const date = li.match(/<div class="day">\s*(\d{4}-\d{2}-\d{2})\s*<\/div>/);
    if (!link || !date) continue;
    const dept = li.match(/담당부서\s*:\s*([^<]+)</);
    items.push({
      id: link[1],
      title: decodeEntities(link[2]).replace(/\s+/g, ' ').trim(),
      department: dept ? dept[1].trim() : null,
      date: date[1],
    });
  }
  return items;
}

export function parsePressBody(html: string, maxLength = 300): string | null {
  const start = html.search(/<div class="body">\s*<div class="cont">/);
  if (start === -1) return null;
  const rest = html.slice(start);
  const end = rest.search(/<div class="(file|board-file|btn-wrap|board-btn)/);
  const text = htmlToText(
    end === -1 ? rest.slice(0, 20000) : rest.slice(0, end),
  );
  if (!text) return null;
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export function pressUrl(id: string): string {
  return `${FSC_ORIGIN}/no010101/${id}`;
}

export function pressDate(date: string): Date {
  return new Date(`${date}T00:00:00+09:00`);
}
