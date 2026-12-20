import { classifyTargets } from './target-classifier';
import { parsePreferences } from './preference-parser';

describe('classifyTargets', () => {
  it.each([
    ['실명의 개인 (개인사업자 제외)', 1, ['누구나']],
    ['만 19세~34세 개인', 3, ['청년']],
    ['군 복무 중인 현역병, 사회복무요원', 3, ['군인']],
    ['국내 거주자인 개인', 1, ['누구나']],
  ])('%s → %j', (text, deny, expected) => {
    expect(classifyTargets(text as string, deny as number)).toEqual(expected);
  });
});

describe('parsePreferences', () => {
  it('번호로 나뉜 조건을 하나씩 읽고 최고우대 줄은 건너뛴다', () => {
    const text = '1. 급여이체 실적 보유 시 : 연 0.3%p\n2. 마케팅 동의 : 연 0.1%p\n* 최고우대금리 : 연 0.4%p';
    expect(parsePreferences(text)).toEqual([
      { name: '급여이체 실적 보유', rate: 0.3 },
      { name: '마케팅 동의', rate: 0.1 },
    ]);
  });

  it('우대조건이 없으면 빈 배열', () => {
    expect(parsePreferences('해당사항 없음')).toEqual([]);
  });
});
