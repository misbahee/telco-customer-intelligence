import { useMemo, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import type { EvaluationPayload } from "../types/data";

interface Props {
  evaluation: EvaluationPayload;
}

interface FigureItem {
  file: string;
  title: string;
  category: "Churn Drivers" | "Model Diagnostics" | "Distributions";
}

const ALL_FIGURES: FigureItem[] = [
  { file: "fig_churn_by_contract.png", title: "Churn by Contract Type", category: "Churn Drivers" },
  { file: "fig_churn_by_internetservice.png", title: "Churn by Internet Service", category: "Churn Drivers" },
  { file: "fig_churn_by_onlinesecurity.png", title: "Churn by Online Security", category: "Churn Drivers" },
  { file: "fig_churn_by_techsupport.png", title: "Churn by Tech Support", category: "Churn Drivers" },
  { file: "fig_churn_by_onlinebackup.png", title: "Churn by Online Backup", category: "Churn Drivers" },
  { file: "fig_churn_by_paymentmethod.png", title: "Churn by Payment Method", category: "Churn Drivers" },
  { file: "fig_tenure_vs_churn.png", title: "Tenure vs. Churn", category: "Churn Drivers" },
  { file: "fig_monthly_charges_vs_churn.png", title: "Monthly Charges vs. Churn", category: "Churn Drivers" },
  { file: "fig_churn_distribution.png", title: "Overall Churn Distribution", category: "Distributions" },
  { file: "fig_charges_distributions.png", title: "Monthly & Total Charges Distributions", category: "Distributions" },
  { file: "fig_correlation_heatmap.png", title: "Numeric Feature Correlation Heatmap", category: "Distributions" },
  { file: "fig_confusion_matrices.png", title: "Confusion Matrix Grid", category: "Model Diagnostics" },
  { file: "fig_roc_curves.png", title: "ROC Curves", category: "Model Diagnostics" },
  { file: "fig_precision_recall_curves.png", title: "Precision-Recall Curves", category: "Model Diagnostics" },
  { file: "fig_threshold_analysis.png", title: "Classification Threshold Analysis", category: "Model Diagnostics" },
  { file: "fig_classification_learning_curve.png", title: "Classification Learning Curve", category: "Model Diagnostics" },
  { file: "fig_feature_coefficients.png", title: "Classification Feature Coefficients", category: "Model Diagnostics" },
  { file: "fig_actual_vs_predicted.png", title: "CLV Actual vs. Predicted", category: "Model Diagnostics" },
  { file: "fig_residual_analysis.png", title: "Regression Residual Analysis", category: "Model Diagnostics" },
  { file: "fig_learning_curve.png", title: "Regression Learning Curve", category: "Model Diagnostics" },
  { file: "fig_coefficients.png", title: "Regression Coefficients", category: "Model Diagnostics" },
];

export function EdaInsightsView({ evaluation }: Props) {
  const [category, setCategory] = useState<"All" | FigureItem["category"]>("All");
  const [selectedFigure, setSelectedFigure] = useState<FigureItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filtered = useMemo(() => {
    if (category === "All") return ALL_FIGURES;
    return ALL_FIGURES.filter((f) => f.category === category);
  }, [category]);

  const openLightbox = (fig: FigureItem) => {
    setSelectedFigure(fig);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setSelectedFigure(null);
  };

  return (
    <div className="space-y-8">
      {/* 5 Editorial Insights */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            Exploratory Research · 7,043 Customers
          </span>
          <h2 className="font-serif-editorial text-3xl text-[var(--text-primary)]">
            Five Findings That Shaped Both Pipelines
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {evaluation.edaFindings.map((finding, idx) => (
            <article
              key={finding.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                    0{idx + 1}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] px-2.5 py-0.5">
                    {finding.stat}
                  </span>
                </div>
                <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)] leading-snug">
                  {finding.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {finding.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openLightbox({
                    file: finding.chart,
                    title: finding.title,
                    category: "Churn Drivers",
                  })
                }
                className="text-left group relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white cursor-pointer"
              >
                <img
                  src={`/data/charts/${finding.chart}`}
                  alt={finding.title}
                  loading="lazy"
                  className="w-full h-36 object-contain p-1.5"
                />
                <span className="absolute bottom-2 right-2 rounded-md bg-black/75 text-white px-2 py-1 text-[10px] inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <Maximize2 className="w-3 h-3" /> Inspect
                </span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Full 21-Figure Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-editorial text-3xl text-[var(--text-primary)]">
              Complete Figure Archive (21 Plots)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Every chart exported from <code className="font-mono-tabular">reports/figures/</code>. Click any plot to zoom.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Churn Drivers", "Distributions", "Model Diagnostics"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  category === cat
                    ? "bg-[var(--accent)] text-black"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((fig) => (
            <button
              key={fig.file}
              type="button"
              onClick={() => openLightbox(fig)}
              className="text-left group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 hover:border-[var(--accent)] transition cursor-pointer space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {fig.title}
                </span>
                <span className="text-[10px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                  {fig.category}
                </span>
              </div>
              <div className="rounded-xl overflow-hidden bg-white border border-[var(--border-subtle)]">
                <img
                  src={`/data/charts/${fig.file}`}
                  alt={fig.title}
                  loading="lazy"
                  className="w-full h-44 object-contain p-1.5"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeLightbox();
        }}
        className="m-auto max-w-4xl w-[92vw] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-6 text-[var(--text-primary)]"
      >
        {selectedFigure && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif-editorial text-2xl">{selectedFigure.title}</h3>
                <p className="text-xs font-mono-tabular text-[var(--text-muted)]">{selectedFigure.file}</p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close figure preview"
                className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={`/data/charts/${selectedFigure.file}`}
              alt={selectedFigure.title}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-white p-2"
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
