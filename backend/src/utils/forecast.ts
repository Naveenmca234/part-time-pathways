export function buildDemandScore(input: { categoryCount: number; locationCount: number; averageAmount: number }) {
  const categoryWeight = Math.min(input.categoryCount * 12, 45);
  const locationWeight = Math.min(input.locationCount * 10, 35);
  const wageWeight = Math.min(Math.round(input.averageAmount / 50), 20);
  const score = Math.max(10, Math.min(100, categoryWeight + locationWeight + wageWeight));
  return {
    score,
    label: score >= 75 ? "HIGH DEMAND" : score >= 50 ? "MEDIUM DEMAND" : "LOW DEMAND"
  };
}
