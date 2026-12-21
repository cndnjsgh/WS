export const TAX_RATE = 0.154;

export type Maturity = {
  principal: number;
  interest: number;
  afterTaxInterest: number;
};

export function calcMaturity(
  monthly: number,
  months: number,
  ratePercent: number,
  type: 'S' | 'M',
  taxFree = false,
): Maturity {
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
  const tax = taxFree ? 0 : Math.round(interest * TAX_RATE);
  return {
    principal: monthly * months,
    interest,
    afterTaxInterest: interest - tax,
  };
}
