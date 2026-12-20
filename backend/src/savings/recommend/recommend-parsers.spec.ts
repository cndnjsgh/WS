import { classifyTargets } from './target-classifier';
import { parsePreferences } from './preference-parser';

describe('classifyTargets', () => {
  it.each([
    ['실명의 개인 (개인사업자 제외)', 1, ['누구나']],
    ['만 19세~34세 개인', 3, ['청년']],
    ['군 복무 중인 현역병, 사회복무요원', 3, ['군인']],
    ['국내 거주자인 개인', 1, ['누구나']],
    // 실제 금감원 데이터에서 잘못 분류됐던 문장들
    ['실명의 개인 및 개인사업자', 1, ['누구나', '사업자']],
    ['개인사업자, 조합(비영리법인 포함), 법인', 1, ['사업자']],
    ['만 19세 이상 ~ 만 39세 이하 개인', 3, ['청년']],
    ['19~39세', 3, ['청년']],
    ["당행 첫 고객 '-당행 미등록 고객 대상", 3, ['첫 거래']],
    ['토스뱅크 아이 통장을 보유한 15세 이하 실명의 개인', 3, ['아동·청소년']],
    ['만 19세미만 자녀 2명 이상을 둔 부모 및 자녀', 3, ['아동·청소년', '다자녀·신혼']],
    ['반려견을 키우는 고객', 3, ['기타']],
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
