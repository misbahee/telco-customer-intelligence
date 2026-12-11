import type { CustomerAnalysis, CustomerProfile, ModelsPayload, RiskTier } from "../types/data";

function yeoJohnson(x: number, lambda: number): number {
  if (x >= 0) {
    if (Math.abs(lambda) < 1e-12) {
      return Math.log(x + 1);
    }
    return (Math.pow(x + 1, lambda) - 1) / lambda;
  }
  if (Math.abs(lambda - 2) < 1e-12) {
    return -Math.log(-x + 1);
  }
  return -(Math.pow(-x + 1, 2 - lambda) - 1) / (2 - lambda);
}

function encodeCategoricals(
  profile: CustomerProfile,
  catFeatures: (keyof CustomerProfile)[],
  categories: string[][]
): number[] {
  const out: number[] = [];
  for (let i = 0; i < catFeatures.length; i++) {
    const val = String(profile[catFeatures[i]]);
    const cats = categories[i];
    for (let j = 0; j < cats.length; j++) {
      out.push(val === cats[j] ? 1 : 0);
    }
  }
  return out;
}

export function predictTotalCharges(profile: CustomerProfile, models: ModelsPayload): number {
  const reg = models.regression;
  const zTenure = (profile.tenure - reg.scalerMean[0]) / reg.scalerScale[0];
  const zMonthly = (profile.MonthlyCharges - reg.scalerMean[1]) / reg.scalerScale[1];

  const polyFeatures = reg.polyPowers.map(([p0, p1]) => {
    const a = p0 === 0 ? 1 : Math.pow(zTenure, p0);
    const b = p1 === 0 ? 1 : Math.pow(zMonthly, p1);
    return a * b;
  });

  const ohe = encodeCategoricals(profile, models.categoricalFeatures, reg.oheCategories);
  const vec = [...polyFeatures, ...ohe];

  let total = reg.intercept;
  for (let i = 0; i < vec.length; i++) {
    total += vec[i] * reg.coef[i];
  }
  return Math.max(0, total);
}

export function predictChurnProbability(profile: CustomerProfile, models: ModelsPayload): number {
  const clf = models.classification;

  const yj = yeoJohnson(profile.TotalCharges, clf.powerLambdas[0]);
  const zTotal = (yj - clf.powerScalerMean[0]) / clf.powerScalerScale[0];

  const zTenure = (profile.tenure - clf.scalerMean[0]) / clf.scalerScale[0];
  const zMonthly = (profile.MonthlyCharges - clf.scalerMean[1]) / clf.scalerScale[1];

  const ohe = encodeCategoricals(profile, models.categoricalFeatures, clf.oheCategories);
  const vec = [zTotal, zTenure, zMonthly, ...ohe];

  let logit = clf.intercept;
  for (let i = 0; i < vec.length; i++) {
    logit += vec[i] * clf.coef[i];
  }
  return 1 / (1 + Math.exp(-logit));
}

export function assignRiskTier(probability: number): RiskTier {
  if (probability >= 0.7) return "High";
  if (probability >= 0.3) return "Medium";
  return "Low";
}

export function analyzeCustomer(
  profile: CustomerProfile,
  models: ModelsPayload,
  threshold = 0.4
): CustomerAnalysis {
  const predictedTotalCharges = predictTotalCharges(profile, models);
  const churnProbability = predictChurnProbability(profile, models);
  const churnLabel: "Yes" | "No" = churnProbability >= threshold ? "Yes" : "No";
  const riskTier = assignRiskTier(churnProbability);

  const remainingHorizonMonths = 1 / Math.max(churnProbability, 0.05);
  const estimatedFutureValue = Number(
    (predictedTotalCharges + profile.MonthlyCharges * remainingHorizonMonths).toFixed(2)
  );

  let recommendation = "Customer is healthy. Continue loyalty programme.";
  if (riskTier === "High" && estimatedFutureValue > 5000) {
    recommendation = "Offer premium retention package.";
  } else if (riskTier === "High") {
    recommendation = "Provide targeted retention discount.";
  } else if (riskTier === "Medium") {
    recommendation = "Monitor customer and send engagement offers.";
  }

  return {
    predictedTotalCharges: Number(predictedTotalCharges.toFixed(2)),
    churnLabel,
    churnProbability,
    riskTier,
    estimatedFutureValue,
    remainingHorizonMonths: Number(remainingHorizonMonths.toFixed(1)),
    recommendation,
  };
}
