import { useEffect, useState } from "react";
import { BarChart3, BookOpen, ExternalLink, FlaskConical, Moon, Radio, SlidersHorizontal, Sun } from "lucide-react";
import { EdaInsightsView } from "./components/EdaInsightsView";
import { ModelLabView } from "./components/ModelLabView";
import { NotebookViewer } from "./components/NotebookViewer";
import { SimulatorView } from "./components/SimulatorView";
import type { EvaluationPayload, ModelsPayload, NotebookDoc } from "./types/data";

type StudioTab = "simulator" | "lab" | "eda" | "notebooks";

const TABS: { id: StudioTab; code: string; label: string; icon: typeof SlidersHorizontal }[] = [
  { id: "simulator", code: "01", label: "Live Simulator", icon: SlidersHorizontal },
  { id: "lab", code: "02", label: "Dual-Model Lab", icon: FlaskConical },
  { id: "eda", code: "03", label: "EDA & Insights", icon: BarChart3 },
  { id: "notebooks", code: "04", label: "Notebooks", icon: BookOpen },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>("simulator");
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("telco-theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  });

  const [models, setModels] = useState<ModelsPayload | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationPayload | null>(null);
  const [notebooks, setNotebooks] = useState<NotebookDoc[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("telco-theme", theme);
  }, [theme]);

  useEffect(() => {
    Promise.all([
      fetch("/data/models.json").then((r) => r.json()),
      fetch("/data/evaluation.json").then((r) => r.json()),
      fetch("/data/notebooks.json").then((r) => r.json()),
    ])
      .then(([m, e, n]) => {
        setModels(m);
        setEvaluation(e);
        setNotebooks(n);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load artifacts"));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Studio Header */}
      <header
        style={{ backgroundColor: "var(--bg-header)" }}
        className="sticky top-0 z-30 border-b border-[var(--border-subtle)] backdrop-blur-md"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)]">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm tracking-tight text-[var(--text-primary)]">
                  Telco Customer Intelligence
                </span>
                <span className="hidden sm:inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-[10px] font-mono-tabular text-[var(--accent-text)]">
                  DUAL-PIPELINE STUDIO
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                Client-side CLV Regression + Churn Classification · Zero Backend
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/misbahee/telco-customer-intelligence"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 space-y-6">
        {/* Editorial Intro + KPI Strip */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">
              IBM Telco Retention &amp; Value Analytics
            </div>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl text-[var(--text-primary)] leading-[1.08]">
              Predict who leaves, and quantify what is at stake.
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Two scikit-learn pipelines—Linear Regression for Customer Lifetime Value and balanced Logistic Regression
              for Churn Risk—running directly in your browser with exact Yeo-Johnson, polynomial, and one-hot parity.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <KpiPill label="Dataset" value="7,043" sub="customers" />
            <KpiPill label="Annual Churn" value="26.5%" sub="1,869 churned" />
            <KpiPill label="Churn AUC-ROC" value="0.8392" sub="79.7% recall" accent />
            <KpiPill label="CLV Test R²" value="0.9032" sub="$698.70 RMSE" />
          </div>
        </section>

        {/* Segmented Studio Navigation */}
        <nav
          role="tablist"
          aria-label="Telco studio workspace"
          className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-black font-semibold"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className={`font-mono-tabular text-[11px] ${active ? "text-black/75" : "text-[var(--text-muted)]"}`}>
                  {tab.code}
                </span>
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Workspace View */}
        {error ? (
          <div className="rounded-2xl border border-[var(--bad)] bg-[var(--bad-soft)] p-6 text-sm text-[var(--bad)]">
            Failed to load model artifacts: {error}
          </div>
        ) : !models || !evaluation || !notebooks ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
            Loading trained scikit-learn pipelines and notebook artifacts…
          </div>
        ) : (
          <div role="tabpanel">
            {activeTab === "simulator" && <SimulatorView models={models} evaluation={evaluation} />}
            {activeTab === "lab" && <ModelLabView evaluation={evaluation} />}
            {activeTab === "eda" && <EdaInsightsView evaluation={evaluation} />}
            {activeTab === "notebooks" && <NotebookViewer notebooks={notebooks} />}
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--text-muted)]">
        Built by <strong className="text-[var(--text-secondary)]">Misbah T V</strong> · IBM Telco Customer Churn
        Dataset · 100% Client-Side Inference
      </footer>
    </div>
  );
}

function KpiPill({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3.5 py-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label}</div>
      <div
        className={`font-mono-tabular text-lg font-semibold mt-0.5 ${
          accent ? "text-[var(--accent-text)]" : "text-[var(--text-primary)]"
        }`}
      >
        {value}
      </div>
      <div className="text-[11px] text-[var(--text-muted)]">{sub}</div>
    </div>
  );
}
