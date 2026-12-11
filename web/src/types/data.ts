export interface CustomerProfile {
  gender: string;
  SeniorCitizen: string;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges: number;
}

export interface CustomerPreset {
  id: string;
  name: string;
  tagline: string;
  profile: CustomerProfile;
  expectedTotalCharges: number;
  expectedChurnProb: number;
}

export interface ModelsPayload {
  categoricalFeatures: (keyof CustomerProfile)[];
  oheCategories: string[][];
  regression: {
    numericFeatures: ["tenure", "MonthlyCharges"];
    scalerMean: number[];
    scalerScale: number[];
    polyPowers: number[][];
    oheCategories: string[][];
    coef: number[];
    intercept: number;
  };
  classification: {
    powerFeature: "TotalCharges";
    powerLambdas: number[];
    powerScalerMean: number[];
    powerScalerScale: number[];
    numericFeatures: ["tenure", "MonthlyCharges"];
    scalerMean: number[];
    scalerScale: number[];
    oheCategories: string[][];
    coef: number[];
    intercept: number;
  };
  presets: CustomerPreset[];
}

export interface ThresholdPoint {
  threshold: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface ClassificationModelRow {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  aucRoc: number;
  winner: boolean;
}

export interface RegressionModelRow {
  model: string;
  featureSet: string;
  r2: number;
  rmse: number;
  production: boolean;
}

export interface DriverRow {
  feature: string;
  coef: number;
}

export interface EdaFinding {
  id: string;
  stat: string;
  title: string;
  detail: string;
  chart: string;
}

export interface EvaluationPayload {
  dataset: {
    totalCustomers: number;
    churnedCustomers: number;
    retainedCustomers: number;
    churnRatePct: number;
    testSamples: number;
    testPositives: number;
    featuresCount: number;
    missingTotalChargesImputed: number;
  };
  classificationModels: ClassificationModelRow[];
  regressionModels: RegressionModelRow[];
  thresholdCurve: ThresholdPoint[];
  classificationDrivers: DriverRow[];
  regressionDrivers: DriverRow[];
  segments: {
    contract: Record<string, number>;
    internet: Record<string, number>;
    payment: Record<string, number>;
  };
  edaFindings: EdaFinding[];
}

export interface NotebookOutput {
  type: "text" | "image";
  text?: string;
  src?: string;
}

export interface NotebookCell {
  type: "markdown" | "code";
  source: string;
  outputs: NotebookOutput[];
}

export interface NotebookDoc {
  id: string;
  filename: string;
  title: string;
  summary: string;
  cellCount: number;
  imageCount: number;
  cells: NotebookCell[];
}

export type RiskTier = "Low" | "Medium" | "High";

export interface CustomerAnalysis {
  predictedTotalCharges: number;
  churnLabel: "Yes" | "No";
  churnProbability: number;
  riskTier: RiskTier;
  estimatedFutureValue: number;
  remainingHorizonMonths: number;
  recommendation: string;
}
