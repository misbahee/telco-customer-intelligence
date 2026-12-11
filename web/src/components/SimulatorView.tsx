import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, DollarSign, RotateCcw, ShieldAlert, Sliders, Sparkles } from "lucide-react";
import { analyzeCustomer } from "../lib/telcoInference";
import type { CustomerProfile, EvaluationPayload, ModelsPayload } from "../types/data";

interface Props {
  models: ModelsPayload;
  evaluation: EvaluationPayload;
}

const YES_NO = ["Yes", "No"];
const INTERNET_SERVICE_OPTS = ["Fiber optic", "DSL", "No"];
const CONTRACT_OPTS = ["Month-to-month", "One year", "Two year"];
const PAYMENT_OPTS = [
  "Electronic check",
  "Mailed check",
  "Bank transfer (automatic)",
  "Credit card (automatic)",
];
const MULTIPLE_LINES_OPTS = ["No", "Yes", "No phone service"];
const ADDON_OPTS = ["No", "Yes", "No internet service"];

export function SimulatorView({ models, evaluation }: Props) {
  const defaultPreset = models.presets[0];
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [profile, setProfile] = useState<CustomerProfile>(defaultPreset.profile);
  const [autoSyncTotal, setAutoSyncTotal] = useState(true);
  const [threshold, setThreshold] = useState(0.4);

  const analysis = useMemo(
    () => analyzeCustomer(profile, models, threshold),
    [profile, models, threshold]
  );

  const closestThresholdRow = useMemo(() => {
    return evaluation.thresholdCurve.reduce((best, curr) =>
      Math.abs(curr.threshold - threshold) < Math.abs(best.threshold - threshold) ? curr : best
    );
  }, [evaluation.thresholdCurve, threshold]);

  const updateField = <K extends keyof CustomerProfile>(key: K, value: CustomerProfile[K]) => {
    setActivePresetId("custom");
    setProfile((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "PhoneService" && value === "No") {
        next.MultipleLines = "No phone service";
      } else if (key === "PhoneService" && value === "Yes" && prev.MultipleLines === "No phone service") {
        next.MultipleLines = "No";
      }
      if (key === "InternetService" && value === "No") {
        next.OnlineSecurity = "No internet service";
        next.OnlineBackup = "No internet service";
        next.DeviceProtection = "No internet service";
        next.TechSupport = "No internet service";
        next.StreamingTV = "No internet service";
        next.StreamingMovies = "No internet service";
      } else if (key === "InternetService" && value !== "No" && prev.InternetService === "No") {
        next.OnlineSecurity = "No";
        next.OnlineBackup = "No";
        next.DeviceProtection = "No";
        next.TechSupport = "No";
        next.StreamingTV = "No";
        next.StreamingMovies = "No";
      }
      if (autoSyncTotal && (key === "tenure" || key === "MonthlyCharges")) {
        next.TotalCharges = Number((next.tenure * next.MonthlyCharges).toFixed(2));
      }
      return next;
    });
  };

  const applyPreset = (id: string) => {
    const found = models.presets.find((p) => p.id === id);
    if (!found) return;
    setActivePresetId(found.id);
    setProfile({ ...found.profile });
  };

  const riskBadgeStyle =
    analysis.riskTier === "High"
      ? { color: "var(--bad)", background: "var(--bad-soft)", borderColor: "var(--bad)" }
      : analysis.riskTier === "Medium"
      ? { color: "var(--warn)", background: "var(--warn-soft)", borderColor: "var(--warn)" }
      : { color: "var(--good)", background: "var(--good-soft)", borderColor: "var(--good)" };

  const probPct = Math.round(analysis.churnProbability * 1000) / 10;

  return (
    <div className="space-y-6">
      {/* Preset Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Customer Archetype Presets
            </h2>
          </div>
          <button
            type="button"
            onClick={() => applyPreset(defaultPreset.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to High-Risk Fiber
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {models.presets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--text-primary)]">{preset.name}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">{preset.tagline}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Customer Workbench */}
        <div className="lg:col-span-7 space-y-5">
          {/* Group 1: Contract & Spend */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
                1. Tenure, Contract &amp; Billing
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncTotal}
                  onChange={(e) => setAutoSyncTotal(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Sync TotalCharges = tenure × monthly
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                  <span>Tenure (months)</span>
                  <span className="font-mono-tabular text-[var(--accent-text)]">{profile.tenure} mo</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={72}
                  step={1}
                  value={profile.tenure}
                  onChange={(e) => updateField("tenure", Number(e.target.value))}
                  className="w-full accent-[var(--accent)] cursor-pointer"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                  <span>Monthly Charges ($)</span>
                  <span className="font-mono-tabular text-[var(--accent-text)]">
                    ${profile.MonthlyCharges.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={120}
                  step={0.5}
                  value={profile.MonthlyCharges}
                  onChange={(e) => updateField("MonthlyCharges", Number(e.target.value))}
                  className="w-full accent-[var(--accent)] cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Contract"
                value={profile.Contract}
                options={CONTRACT_OPTS}
                onChange={(v) => updateField("Contract", v)}
              />
              <SelectField
                label="Payment Method"
                value={profile.PaymentMethod}
                options={PAYMENT_OPTS}
                onChange={(v) => updateField("PaymentMethod", v)}
              />
              <SelectField
                label="Paperless Billing"
                value={profile.PaperlessBilling}
                options={YES_NO}
                onChange={(v) => updateField("PaperlessBilling", v)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Historical TotalCharges ($) — used by Churn Classifier (Yeo-Johnson transformed)
              </label>
              <input
                type="number"
                min={0}
                max={10000}
                step={10}
                value={profile.TotalCharges}
                disabled={autoSyncTotal}
                onChange={(e) => updateField("TotalCharges", Math.max(0, Number(e.target.value) || 0))}
                className="w-full sm:w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-2 text-sm font-mono-tabular text-[var(--text-primary)] disabled:opacity-60"
              />
            </div>
          </div>

          {/* Group 2: Internet & Add-on Services */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
              2. Connectivity &amp; Service Add-ons
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Internet Service"
                value={profile.InternetService}
                options={INTERNET_SERVICE_OPTS}
                onChange={(v) => updateField("InternetService", v)}
              />
              <SelectField
                label="Phone Service"
                value={profile.PhoneService}
                options={YES_NO}
                onChange={(v) => updateField("PhoneService", v)}
              />
              <SelectField
                label="Multiple Lines"
                value={profile.MultipleLines}
                options={profile.PhoneService === "No" ? ["No phone service"] : MULTIPLE_LINES_OPTS}
                onChange={(v) => updateField("MultipleLines", v)}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ["OnlineSecurity", "Online Security"],
                  ["OnlineBackup", "Online Backup"],
                  ["DeviceProtection", "Device Protection"],
                  ["TechSupport", "Tech Support"],
                  ["StreamingTV", "Streaming TV"],
                  ["StreamingMovies", "Streaming Movies"],
                ] as const
              ).map(([field, label]) => (
                <SelectField
                  key={field}
                  label={label}
                  value={profile[field]}
                  options={profile.InternetService === "No" ? ["No internet service"] : ADDON_OPTS}
                  onChange={(v) => updateField(field, v)}
                />
              ))}
            </div>
          </div>

          {/* Group 3: Demographics */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
              3. Customer Demographics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <SelectField
                label="Gender"
                value={profile.gender}
                options={["Male", "Female"]}
                onChange={(v) => updateField("gender", v)}
              />
              <SelectField
                label="Senior Citizen"
                value={profile.SeniorCitizen}
                options={YES_NO}
                onChange={(v) => updateField("SeniorCitizen", v)}
              />
              <SelectField
                label="Partner"
                value={profile.Partner}
                options={YES_NO}
                onChange={(v) => updateField("Partner", v)}
              />
              <SelectField
                label="Dependents"
                value={profile.Dependents}
                options={YES_NO}
                onChange={(v) => updateField("Dependents", v)}
              />
            </div>
          </div>
        </div>

        {/* Right: Sticky Dual-Model Readout */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Dual-Pipeline Prediction
                </p>
                <h3 className="font-serif-editorial text-3xl text-[var(--text-primary)] mt-0.5">
                  Customer Intelligence Brief
                </h3>
              </div>
              <span
                style={riskBadgeStyle}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
              >
                {analysis.riskTier === "High" ? (
                  <ShieldAlert className="w-3.5 h-3.5" />
                ) : analysis.riskTier === "Medium" ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                {analysis.riskTier} Risk
              </span>
            </div>

            {/* Churn Probability Meter */}
            <div className="rounded-xl bg-[var(--bg-surface-alt)] p-4 border border-[var(--border-subtle)]">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Churn Probability (Logistic Regression)
                </span>
                <span className="font-mono-tabular text-3xl font-semibold text-[var(--text-primary)]">
                  {probPct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full rounded-full bg-[var(--bg-page)] overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(2, probPct))}%`,
                    backgroundColor:
                      analysis.riskTier === "High"
                        ? "var(--bad)"
                        : analysis.riskTier === "Medium"
                        ? "var(--warn)"
                        : "var(--good)",
                  }}
                />
                <div
                  title={`Decision threshold: ${Math.round(threshold * 100)}%`}
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--text-primary)]"
                  style={{ left: `${threshold * 100}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>
                  Verdict @ {Math.round(threshold * 100)}% cutoff:{" "}
                  <strong className="text-[var(--text-primary)]">
                    {analysis.churnLabel === "Yes" ? "Flagged as Churn" : "Retained"}
                  </strong>
                </span>
                <span className="font-mono-tabular">AUC 0.8392</span>
              </div>
            </div>

            {/* Regression CLV & Future Value */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <DollarSign className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Predicted CLV</span>
                </div>
                <div className="font-mono-tabular text-xl font-semibold text-[var(--text-primary)] mt-1">
                  ${analysis.predictedTotalCharges.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Linear Reg (R² = 0.903)
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3.5">
                <div className="text-xs text-[var(--text-muted)]">Est. Future Value</div>
                <div className="font-mono-tabular text-xl font-semibold text-[var(--accent-text)] mt-1">
                  ${analysis.estimatedFutureValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  ~{analysis.remainingHorizonMonths} mo horizon
                </div>
              </div>
            </div>

            {/* Actionable Recommendation */}
            <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Recommended Retention Action
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-1">
                {analysis.recommendation}
              </p>
            </div>

            {/* Live Decision Threshold Slider */}
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                  <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Decision Threshold
                </span>
                <span className="font-mono-tabular font-semibold text-[var(--accent-text)]">
                  {threshold.toFixed(2)} {threshold === 0.4 ? "(App Default)" : ""}
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <div className="grid grid-cols-3 gap-2 text-center rounded-lg bg-[var(--bg-surface-alt)] p-2 text-xs">
                <div>
                  <div className="text-[var(--text-muted)]">Precision</div>
                  <div className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {(closestThresholdRow.precision * 100).toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Recall</div>
                  <div className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {(closestThresholdRow.recall * 100).toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">F1 Score</div>
                  <div className="font-mono-tabular font-semibold text-[var(--accent-text)]">
                    {(closestThresholdRow.f1 * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="block text-xs font-medium text-[var(--text-secondary)]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}
