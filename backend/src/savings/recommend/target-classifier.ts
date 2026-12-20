export const TARGETS = [
  '누구나',
  '청년',
  '군인',
  '첫 거래',
  '서민·저소득',
  '시니어',
  '아동·청소년',
  '다자녀·신혼',
  '장애인·보훈',
  '사업자',
  '지역 거주자',
] as const;
export type Target = (typeof TARGETS)[number] | '기타';

const REGIONS = '서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|충청|전북|전남|전라|경북|경남|경상|제주';

const RULES: [Target, RegExp][] = [
  ['청년', /청년|사회\s?초년생|대학생|만\s?1[89]\s?세?\s?[~∼～-]\s?(만\s?)?3[49]\s?세/],
  ['군인', /군인|장병|현역|병사|사회복무|군\s?복무|부사관/],
  ['첫 거래', /첫\s?거래|신규\s?(고객|회원)|최초\s?(거래|가입)/],
  ['서민·저소득', /서민|기초생활|차상위|근로장려|저소득|소년소녀가장|한부모/],
  ['시니어', /만\s?(5[05]|6[05]|70)\s?세\s?이상|어르신|노인|시니어/],
  ['아동·청소년', /만\s?1[0-8]\s?세\s?(이하|미만)|미성년|아동|어린이|청소년/],
  ['다자녀·신혼', /다자녀|다둥이|신혼|임산부|임신|출산|예비\s?부부/],
  ['장애인·보훈', /장애인|국가\s?유공|보훈|독립\s?유공/],
  ['사업자', /사업자|소상공인|자영업/],
  ['지역 거주자', new RegExp(`(${REGIONS})[^\\s,]*\\s?(지역\\s?)?(내\\s?)?(거주|소재)`)],
];

export function classifyTargets(member: string | null | undefined, joinDeny: number): Target[] {
  // "(개인사업자 제외)"처럼 제외 대상을 적은 부분은 지우고 검사
  const text = (member ?? '').replace(/\([^)]*제외[^)]*\)/g, '').replace(/[^,.\n]*제외/g, '');
  const found = RULES.filter(([, re]) => re.test(text)).map(([t]) => t);
  if (joinDeny === 2 && !found.includes('서민·저소득')) found.push('서민·저소득');
  if (found.length) return found;
  return joinDeny === 1 ? ['누구나'] : ['기타'];
}
