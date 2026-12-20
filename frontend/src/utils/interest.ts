export const TAX_RATE = 0.154;

// 백엔드 recommend/interest.ts와 같은 계산 (우대조건 버튼을 누를 때 화면에서 바로 다시 계산)
export function calcMaturity(monthly: number, months: number, ratePercent: number, type: 'S' | 'M', taxFree = false) {
  const r = ratePercent / 100;
  let interest = 0;
  if (type === 'S') {
    interest = (monthly * r * months * (months + 1)) / 24;
  } else {
    for (let k = 1; k <= months; k++) {
      interest += monthly * (Math.pow(1 + r / 12, k) - 1);
    }
  }
  interest = Math.round(interest);
  const tax = taxFree ? 0 : Math.round(interest * TAX_RATE); // 비과세면 세금 없음
  return { principal: monthly * months, interest, afterTaxInterest: interest - tax };
}
