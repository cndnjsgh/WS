export const TAX_RATE = 0.154; // 이자소득세 14% + 지방소득세 1.4%

export type Maturity = {
  principal: number; // 원금 합계
  interest: number; // 세전 이자
  afterTaxInterest: number; // 세후 이자
};

/** 매달 같은 금액을 넣을 때 만기 수령액 (원 단위 반올림) */
export function calcMaturity(
  monthly: number,
  months: number,
  ratePercent: number,
  type: 'S' | 'M',
  taxFree = false, // 비과세 상품이면 이자소득세를 빼지 않음
): Maturity {
  const r = ratePercent / 100;
  let interest = 0;
  if (type === 'S') {
    // 단리: 월 납입액 × 연 금리 × n(n+1)/2 ÷ 12
    interest = (monthly * r * months * (months + 1)) / 24;
  } else {
    // 월 복리: 각 달에 넣은 돈이 만기까지 남은 개월 수만큼 복리로 불어남
    for (let k = 1; k <= months; k++) {
      interest += monthly * (Math.pow(1 + r / 12, k) - 1);
    }
  }
  interest = Math.round(interest);
  const tax = taxFree ? 0 : Math.round(interest * TAX_RATE);
  return { principal: monthly * months, interest, afterTaxInterest: interest - tax };
}
