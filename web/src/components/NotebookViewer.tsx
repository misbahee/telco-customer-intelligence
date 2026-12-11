import { useState } from "react";
import { BookOpen, Code2, FileText } from "lucide-react";
import type { NotebookDoc } from "../types/data";

interface Props {
  notebooks: NotebookDoc[];
}

export function NotebookViewer({ notebooks }: Props) {
  const [activeId, setActiveId] = useState(notebooks[0]?.id ?? "");
  const active = notebooks.find((n) => n.id === activeId) ?? notebooks[0];

  if (!active) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-4 space-y-2.5 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            <BookOpen className="w-4 h-4" />
            Jupyter Notebooks ({notebooks.length})
          </div>
          <div className="space-y-2">
            {notebooks.map((nb) => {
              const selected = nb.id === active.id;
              return (
                <button
                  key={nb.id}
                  type="button"
                  onClick={() => setActiveId(nb.id)}
                  className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{nb.title}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">{nb.summary}</div>
                  <div className="mt-2 flex gap-3 text-[11px] font-mono-tabular text-[var(--text-secondary)]">
                    <span>{nb.cellCount} cells</span>
                    <span>{nb.imageCount} charts</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Notebook Canvas */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-editorial text-3xl text-[var(--text-primary)]">{active.title}</h2>
            <span className="font-mono-tabular text-xs rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-1 text-[var(--text-secondary)]">
              notebooks/{active.filename}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">{active.summary}</p>
        </div>

        <div className="space-y-3">
          {active.cells.map((cell, idx) => (
            <div
              key={`${active.id}-${idx}`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[11px] font-mono-tabular text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  {cell.type === "code" ? (
                    <Code2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  )}
                  {cell.type.toUpperCase()}
                </span>
                <span>In [{idx + 1}]</span>
              </div>

              {cell.type === "markdown" ? (
                <div className="p-4 text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
                  {cell.source}
                </div>
              ) : (
                <pre className="p-4 text-xs font-mono-tabular text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
                  <code>{cell.source}</code>
                </pre>
              )}

              {cell.outputs.length > 0 && (
                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)]/60 p-4 space-y-3">
                  {cell.outputs.map((out, oIdx) =>
                    out.type === "image" && out.src ? (
                      <img
                        key={oIdx}
                        src={out.src}
                        alt={`Notebook output ${idx + 1}-${oIdx + 1}`}
                        loading="lazy"
                        className="max-w-full rounded-xl border border-[var(--border-subtle)] bg-white p-1.5"
                      />
                    ) : (
                      <pre
                        key={oIdx}
                        className="text-[11px] font-mono-tabular text-[var(--text-muted)] overflow-x-auto whitespace-pre-wrap"
                      >
                        {out.text}
                      </pre>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
