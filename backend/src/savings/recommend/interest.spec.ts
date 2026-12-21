import { calcMaturity } from './interest';

describe('calcMaturity', () => {
  it('단리: 월 10만 원, 12개월, 연 3%', () => {
    expect(calcMaturity(100000, 12, 3, 'S')).toEqual({
      principal: 1200000,
      interest: 19500,
      afterTaxInterest: 16497,
    });
  });

  it('복리: 같은 조건이면 단리보다 이자가 많다', () => {
    const simple = calcMaturity(100000, 12, 3, 'S');
    const compound = calcMaturity(100000, 12, 3, 'M');
    expect(compound.interest).toBe(19680);
    expect(compound.interest).toBeGreaterThan(simple.interest);
  });

  it('비과세면 세후 이자 = 세전 이자', () => {
    expect(calcMaturity(300000, 18, 5, 'S', true)).toEqual({
      principal: 5400000,
      interest: 213750,
      afterTaxInterest: 213750,
    });
  });

  it('금리 0%면 이자도 0', () => {
    expect(calcMaturity(300000, 6, 0, 'S').interest).toBe(0);
  });
});
