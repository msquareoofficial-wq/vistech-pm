"use client";
// Powered By Vistech Force
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, CalendarDays, Pencil } from "lucide-react";
import type { ProjectPhase, PhaseName } from "@prisma/client";

const phaseLabels: Record<PhaseName, string> = {
  discovery: "Discovery",
  scope_lock: "Scope Lock",
  wireframing: "Wireframing",
  figma_design: "Figma Design",
  alpha: "Alpha",
  beta: "Beta",
  uat: "UAT",
  delivered: "Delivered",
};

const statusConfig: Record<string, { label: string; dot: string; text: string; bg: string }> = {
  not_started: { label: "Not Started", dot: "bg-slate-300", text: "text-slate-500", bg: "bg-slate-50 dark:bg-slate-800/50" },
  in_progress:  { label: "In Progress", dot: "bg-indigo-500 animate-pulse", text: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50/60 dark:bg-indigo-900/20" },
  completed:    { label: "Completed",   dot: "bg-green-500", text: "text-green-600 dark:text-green-400", bg: "bg-green-50/60 dark:bg-green-900/20" },
  skipped:      { label: "Skipped",     dot: "bg-slate-200", text: "text-slate-400", bg: "bg-slate-50 dark:bg-slate-800/30" },
};

const statusOptions = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress",  label: "In Progress" },
  { value: "completed",    label: "Completed" },
  { value: "skipped",      label: "Skipped" },
];

type PhaseForm = { status: string; start_date: string; end_date: string; notes: string };

export function PhaseTimeline({ phases }: { phases: ProjectPhase[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, PhaseForm>>({});
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function openPhase(phase: ProjectPhase) {
    setForm((prev) => ({
      ...prev,
      [phase.id]: {
        status: phase.status,
        start_date: phase.start_date ? new Date(phase.start_date).toISOString().split("T")[0] : "",
        end_date: phase.end_date ? new Date(phase.end_date).toISOString().split("T")[0] : "",
        notes: phase.notes ?? "",
      },
    }));
    setOpen(open === phase.id ? null : phase.id);
  }

  async function savePhase(phase: ProjectPhase) {
    const f = form[phase.id];
    if (!f) return;
    setLoading(phase.id);
    await fetch(`/api/phases/${phase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: f.status,
        start_date: f.start_date || null,
        end_date: f.end_date || null,
        notes: f.notes || null,
      }),
    });
    setLoading(null);
    setOpen(null);
    router.refresh();
  }

  const completed = phases.filter((p) => p.status === "completed").length;
  const pct = phases.length > 0 ? Math.round((completed / phases.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">Project Phases</h3>
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{pct}% complete</span>
        </div>
      </div>

      {/* Phase list */}
      <div className="divide-y divide-slate-50 dark:divide-slate-800">
        {phases.map((phase, i) => {
          const cfg = statusConfig[phase.status] ?? statusConfig.not_started;
          const f = form[phase.id];
          const isOpen = open === phase.id;

          return (
            <div key={phase.id}>
              {/* Phase row */}
              <button
                onClick={() => openPhase(phase)}
                className={`flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${isOpen ? cfg.bg : ""}`}
              >
                {/* Number circle */}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    phase.status === "completed"
                      ? "bg-green-500 text-white"
                      : phase.status === "in_progress"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {phase.status === "completed" ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {phaseLabels[phase.phase_name]}
                  </p>
                  {(phase.start_date || phase.end_date) && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays className="h-3 w-3" />
                      {phase.start_date && new Date(phase.start_date).toLocaleDateString("en", { month: "short", day: "numeric" })}
                      {phase.start_date && phase.end_date && " → "}
                      {phase.end_date && new Date(phase.end_date).toLocaleDateString("en", { month: "short", day: "numeric" })}
                    </p>
                  )}
                </div>

                {/* Status badge */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.text} ${cfg.bg}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </span>
                  <Pencil className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-400" />
                </div>
              </button>

              {/* Inline editor */}
              {isOpen && f && (
                <div ref={popupRef} className={`border-t border-slate-100 px-5 py-4 dark:border-slate-800 ${cfg.bg}`}>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {/* Status */}
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
                      <div className="relative">
                        <select
                          value={f.status}
                          onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, status: e.target.value } }))}
                          className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {statusOptions.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>

                    {/* Start date */}
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">Start Date</label>
                      <input
                        type="date"
                        value={f.start_date}
                        onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, start_date: e.target.value } }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </div>

                    {/* End date */}
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">End Date</label>
                      <input
                        type="date"
                        value={f.end_date}
                        onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, end_date: e.target.value } }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">Notes</label>
                      <input
                        type="text"
                        value={f.notes}
                        onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, notes: e.target.value } }))}
                        placeholder="Optional..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-300 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => savePhase(phase)}
                      disabled={loading === phase.id}
                      className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {loading === phase.id ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={() => setOpen(null)}
                      className="rounded-lg border border-slate-200 px-4 py-1.5 text-sm text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
