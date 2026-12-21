export const TARGETS = [
  '누구나',
  '청년',
  '직장인',
  '군인',
  '첫 거래',
  '서민·저소득',
  '시니어',
  '아동·청소년',
  '다자녀·신혼',
  '장애인·보훈',
  '사업자',
  '지역 거주자',
  '기타',
] as const;
export type Target = (typeof TARGETS)[number];

const REGIONS =
  '서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|충청|전북|전남|전라|경북|경남|경상|제주';

const RULES: [Target, RegExp][] = [
  [
    '청년',
    /청년|사회\s?초년생|대학생|(만\s?)?1[89]\s?세?\s?(이상\s?)?[~∼～-]\s?(만\s?)?3[49]\s?세/,
  ],
  ['군인', /군인|장병|현역|병사|사회복무|군\s?복무|부사관/],
  ['직장인', /직장인|근로자|근무하는|근무자|급여\s?소득자|재직/],
  [
    '첫 거래',
    /첫\s?(거래|고객)|신규\s?(고객|회원)|최초\s?(거래|가입)|미등록\s?고객/,
  ],
  ['서민·저소득', /서민|기초생활|차상위|근로장려|저소득|소년소녀가장|한부모/],
  ['시니어', /만\s?(5[05]|6[05]|70)\s?세\s?이상|어르신|노인|시니어/],
  [
    '아동·청소년',
    /(만\s?)?(1[0-8]\s?세\s?(이하|미만)|19\s?세\s?미만)|미성년|아동|어린이|청소년/,
  ],
  [
    '다자녀·신혼',
    /다자녀|다둥이|신혼|임산부|임신|출산|예비\s?부부|자녀\s?[2-9]\s?명\s?이상|[두세]\s?명\s?이상의?\s?(미성년\s?)?자녀/,
  ],
  ['장애인·보훈', /장애인|국가\s?유공|보훈|독립\s?유공/],
  ['사업자', /사업자|소상공인|자영업/],
  ['지역 거주자', new RegExp(`(${REGIONS})[^,.\\n]{0,15}(거주|소재)`)],
];

const GENERIC =
  /^(제한\s?없음|(만\s?\d{1,2}\s?세\s?이상\s?)?(실명의\s?)?개인(\s?고객)?(\s?\([^)]*\))?)$/;

export function classifyTargets(
  member: string | null | undefined,
  joinDeny: number,
): Target[] {
  const text = (member ?? '')
    .replace(/\([^)]*제외[^)]*\)/g, '')
    .replace(/[^,.\n]*제외/g, '');
  const found = RULES.filter(([, re]) => re.test(text)).map(([t]) => t);
  if (joinDeny === 2 && !found.includes('서민·저소득'))
    found.push('서민·저소득');
  if (
    joinDeny === 1 &&
    found.length === 1 &&
    found[0] === '사업자' &&
    /개인(?!\s?사업자)/.test(text)
  ) {
    found.unshift('누구나');
  }
  if (found.length) return found;
  if (joinDeny === 1 || GENERIC.test(text.trim())) return ['누구나'];
  return ['기타'];
}
