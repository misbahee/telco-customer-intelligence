import { useMemo, useState } from "react";
import { Award, Info, TrendingUp } from "lucide-react";
import type { EvaluationPayload } from "../types/data";

interface Props {
  evaluation: EvaluationPayload;
}

export function ModelLabView({ evaluation }: Props) {
  const [threshold, setThreshold] = useState(0.4);

  const activePoint = useMemo(() => {
    return evaluation.thresholdCurve.reduce((best, curr) =>
      Math.abs(curr.threshold - threshold) < Math.abs(best.threshold - threshold) ? curr : best
    );
  }, [evaluation.thresholdCurve, threshold]);

  const maxClfCoef = Math.max(...evaluation.classificationDrivers.map((d) => Math.abs(d.coef)), 1);
  const maxRegCoef = Math.max(...evaluation.regressionDrivers.map((d) => Math.abs(d.coef)), 1);

  return (
    <div className="space-y-6">
      {/* Leaderboards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Classification Leaderboard */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Model 2 · Classification
              </span>
              <h2 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
                Churn Prediction Leaderboard
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]">
              <Award className="w-3.5 h-3.5" /> Winner: Logistic Regression
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-medium">Model</th>
                  <th className="py-2 px-2 font-medium text-right">Acc</th>
                  <th className="py-2 px-2 font-medium text-right">Prec</th>
                  <th className="py-2 px-2 font-medium text-right">Recall</th>
                  <th className="py-2 px-2 font-medium text-right">F1</th>
                  <th className="py-2 pl-2 font-medium text-right">AUC-ROC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {evaluation.classificationModels.map((row) => (
                  <tr
                    key={row.model}
                    className={row.winner ? "bg-[var(--accent-soft)]/60 font-semibold" : ""}
                  >
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">{row.model}</td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular">
                      {(row.accuracy * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular">
                      {(row.precision * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular">
                      {(row.recall * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[var(--accent-text)]">
                      {(row.f1 * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono-tabular">{row.aucRoc.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Optimised for Recall (79.7%) and F1 (63.1%) with{" "}
            <code className="font-mono-tabular text-[var(--text-secondary)]">class_weight='balanced'</code> on
            2,113 stratified test customers.
          </p>
        </section>

        {/* Regression Leaderboard */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Model 1 · Regression
              </span>
              <h2 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
                Customer Lifetime Value (TotalCharges)
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--good-soft)] px-2.5 py-1 text-xs font-medium text-[var(--good)]">
              <TrendingUp className="w-3.5 h-3.5" /> R² = 0.9032
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-medium">Model</th>
                  <th className="py-2 px-2 font-medium">Feature Set</th>
                  <th className="py-2 px-2 font-medium text-right">Test R²</th>
                  <th className="py-2 pl-2 font-medium text-right">Test RMSE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {evaluation.regressionModels.map((row, idx) => (
                  <tr
                    key={`${row.model}-${idx}`}
                    className={row.production ? "bg-[var(--accent-soft)]/60 font-semibold" : ""}
                  >
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">{row.model}</td>
                    <td className="py-2.5 px-2 text-[var(--text-secondary)]">{row.featureSet}</td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[var(--accent-text)]">
                      {row.r2.toFixed(4)}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono-tabular">${row.rmse.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-3 text-xs text-[var(--text-primary)] flex gap-2.5">
            <Info className="w-4 h-4 shrink-0 text-[var(--warn)] mt-0.5" />
            <div>
              <strong>Analytical Finding (Set B):</strong> Including{" "}
              <code className="font-mono-tabular">tenure × MonthlyCharges</code> yields R² = 1.0000 because{" "}
              <code className="font-mono-tabular">TotalCharges</code> is algebraically defined by that product. The
              production pipeline uses Feature Set A.
            </div>
          </div>
        </section>
      </div>

      {/* Live Threshold Explorer + Confusion Matrix */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
              Interactive Threshold &amp; Confusion Matrix ({evaluation.dataset.testSamples.toLocaleString()} Test Customers)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Slide the classification probability cutoff to inspect false positives vs. missed churners in real time.
            </p>
          </div>
          <div className="flex items-center gap-3 min-w-[240px]">
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 accent-[var(--accent)] cursor-pointer"
            />
            <span className="font-mono-tabular text-sm font-semibold text-[var(--accent-text)] w-12 text-right">
              {activePoint.threshold.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            <MatrixCell label="True Positive (Caught Churn)" value={activePoint.tp} tone="good" />
            <MatrixCell label="False Positive (False Alarm)" value={activePoint.fp} tone="warn" />
            <MatrixCell label="False Negative (Missed Churn)" value={activePoint.fn} tone="bad" />
            <MatrixCell label="True Negative (Retained)" value={activePoint.tn} tone="neutral" />
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricBox label="Accuracy" value={`${(activePoint.accuracy * 100).toFixed(1)}%`} />
            <MetricBox label="Precision" value={`${(activePoint.precision * 100).toFixed(1)}%`} />
            <MetricBox label="Recall" value={`${(activePoint.recall * 100).toFixed(1)}%`} />
            <MetricBox label="F1 Score" value={`${(activePoint.f1 * 100).toFixed(1)}%`} highlight />
          </div>
        </div>
      </section>

      {/* Feature Drivers */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
            Top Churn Drivers (Log-Odds Coefficients)
          </h3>
          <div className="space-y-2">
            {evaluation.classificationDrivers.map((d) => {
              const pct = (Math.abs(d.coef) / maxClfCoef) * 100;
              const positive = d.coef >= 0;
              return (
                <div key={d.feature} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-5 truncate font-mono-tabular text-[var(--text-secondary)]">
                    {d.feature}
                  </span>
                  <div className="col-span-5 h-2 rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: positive ? "var(--bad)" : "var(--good)",
                      }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono-tabular text-[var(--text-primary)]">
                    {positive ? "+" : ""}
                    {d.coef.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
            Top CLV Drivers (Standardized $ Impact)
          </h3>
          <div className="space-y-2">
            {evaluation.regressionDrivers.map((d) => {
              const pct = (Math.abs(d.coef) / maxRegCoef) * 100;
              const positive = d.coef >= 0;
              return (
                <div key={d.feature} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-5 truncate font-mono-tabular text-[var(--text-secondary)]">
                    {d.feature}
                  </span>
                  <div className="col-span-5 h-2 rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: positive ? "var(--accent)" : "var(--text-muted)",
                      }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono-tabular text-[var(--text-primary)]">
                    {positive ? "+" : ""}${d.coef.toFixed(0)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Key Diagnostic Figures */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          { file: "fig_roc_curves.png", title: "ROC Curves — 5 Classifiers" },
          { file: "fig_precision_recall_curves.png", title: "Precision-Recall Curves" },
          { file: "fig_threshold_analysis.png", title: "Threshold Analysis (Logistic Regression)" },
          { file: "fig_residual_analysis.png", title: "Regression Residual Diagnostics" },
        ].map((item) => (
          <figure
            key={item.file}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2"
          >
            <figcaption className="text-xs font-semibold text-[var(--text-secondary)]">
              {item.title}
            </figcaption>
            <img
              src={`/data/charts/${item.file}`}
              alt={item.title}
              loading="lazy"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-white"
            />
          </figure>
        ))}
      </section>
    </div>
  );
}

function MatrixCell({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "good" | "warn" | "bad" | "neutral";
}) {
  const bg =
    tone === "good"
      ? "var(--good-soft)"
      : tone === "warn"
      ? "var(--warn-soft)"
      : tone === "bad"
      ? "var(--bad-soft)"
      : "var(--bg-surface-alt)";
  const color =
    tone === "good"
      ? "var(--good)"
      : tone === "warn"
      ? "var(--warn)"
      : tone === "bad"
      ? "var(--bad)"
      : "var(--text-primary)";

  return (
    <div
      style={{ backgroundColor: bg }}
      className="rounded-xl border border-[var(--border-subtle)] p-3.5"
    >
      <div className="text-[11px] font-medium text-[var(--text-secondary)]">{label}</div>
      <div style={{ color }} className="font-mono-tabular text-2xl font-semibold mt-1">
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function MetricBox({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 text-center">
      <div className="text-[11px] text-[var(--text-muted)]">{label}</div>
      <div
        className={`font-mono-tabular text-lg font-semibold mt-0.5 ${
          highlight ? "text-[var(--accent-text)]" : "text-[var(--text-primary)]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
