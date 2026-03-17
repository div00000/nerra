export type FraudAssessment = {
  score: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  reason: string;
};

export function assessTransferRisk(input: { currency: "NGN" | "BTC" | "USDT"; amount: number }) {
  if (input.currency === "NGN" && input.amount >= 1000000) {
    return {
      score: 88,
      severity: "HIGH",
      reason: "High value NGN transfer threshold exceeded"
    } satisfies FraudAssessment;
  }

  if (input.currency === "BTC" && input.amount >= 0.5) {
    return {
      score: 92,
      severity: "CRITICAL",
      reason: "Large BTC transfer requires step-up review"
    } satisfies FraudAssessment;
  }

  return {
    score: 18,
    severity: "LOW",
    reason: "Normal transfer pattern"
  } satisfies FraudAssessment;
}

