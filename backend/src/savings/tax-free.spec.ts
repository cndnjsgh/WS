import { isTaxFree } from './tax-free';

describe('isTaxFree', () => {
  it('기한 전날·당일은 비과세, 다음 날부터는 과세', () => {
    expect(isTaxFree('2026-12-31', new Date('2026-12-30T12:00:00+09:00'))).toBe(
      true,
    );
    expect(isTaxFree('2026-12-31', new Date('2026-12-31T23:59:00+09:00'))).toBe(
      true,
    );
    expect(isTaxFree('2026-12-31', new Date('2027-01-01T00:01:00+09:00'))).toBe(
      false,
    );
  });

  it('기한이 없으면 과세', () => {
    expect(isTaxFree(null)).toBe(false);
  });
});
