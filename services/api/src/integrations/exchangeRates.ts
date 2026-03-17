const ngnReference = {
  NGN: 1,
  USDT: 1650,
  BTC: 122000000
} as const;

export function getIndicativeRate(fromCurrency: keyof typeof ngnReference, toCurrency: keyof typeof ngnReference) {
  if (fromCurrency === toCurrency) {
    return 1;
  }

  const fromInNgn = ngnReference[fromCurrency];
  const toInNgn = ngnReference[toCurrency];

  return fromInNgn / toInNgn;
}

export function quoteConversion(
  fromCurrency: keyof typeof ngnReference,
  toCurrency: keyof typeof ngnReference,
  amountIn: number
) {
  const rate = getIndicativeRate(fromCurrency, toCurrency);
  const feeRate = fromCurrency === "NGN" || toCurrency === "NGN" ? 0.0125 : 0.0075;
  const gross = amountIn * rate;
  const feeAmount = gross * feeRate;

  return {
    fxRate: Number(rate.toFixed(8)),
    amountOut: Number((gross - feeAmount).toFixed(8)),
    feeAmount: Number(feeAmount.toFixed(8))
  };
}

