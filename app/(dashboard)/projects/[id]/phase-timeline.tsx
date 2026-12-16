"use client";
// Powered By Vistech Force
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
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

  const activePhase = phases.find((p) => open === p.id);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">Project Phases</h3>
        <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{pct}% complete</span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-1.5 rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      {/* Phases — full width */}
      <div className="flex w-full items-start justify-between">
        {phases.map((phase, i) => {
          const isCompleted = phase.status === "completed";
          const isActive = phase.status === "in_progress";
          const isLast = i === phases.length - 1;

          return (
            <div key={phase.id} className="flex flex-1 items-center">
              {/* Circle + label */}
              <div className="flex flex-col items-center w-full">
                <button
                  onClick={() => openPhase(phase)}
                  title={phaseLabels[phase.phase_name]}
                  className="group flex flex-col items-center gap-2 outline-none"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition-all group-hover:scale-110 group-hover:shadow-md ${
                      isCompleted
                        ? "border-green-500 bg-green-500 text-white"
                        : isActive
                        ? "border-indigo-500 bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-900/50"
                        : open === phase.id
                        ? "border-indigo-400 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30"
                        : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 group-hover:border-indigo-300 group-hover:text-indigo-500"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                  </div>
                  <span
                    className={`text-center text-[11px] font-medium leading-tight ${
                      isCompleted
                        ? "text-green-600 dark:text-green-400"
                        : isActive
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {phaseLabels[phase.phase_name]}
                  </span>
                </button>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div
                  className={`mx-1 mt-[-18px] h-0.5 w-full shrink-0 rounded-full ${
                    isCompleted ? "bg-green-400" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Inline editor — shown below when a phase is open */}
      {activePhase && form[activePhase.id] && (
        <div ref={popupRef} className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900/40 dark:bg-indigo-900/10">
          <p className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Edit: {phaseLabels[activePhase.phase_name]}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
              <div className="relative">
                <select
                  value={form[activePhase.id].status}
                  onChange={(e) => setForm((prev) => ({ ...prev, [activePhase.id]: { ...prev[activePhase.id], status: e.target.value } }))}
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {statusOptions.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Start Date</label>
              <input
                type="date"
                value={form[activePhase.id].start_date}
                onChange={(e) => setForm((prev) => ({ ...prev, [activePhase.id]: { ...prev[activePhase.id], start_date: e.target.value } }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">End Date</label>
              <input
                type="date"
                value={form[activePhase.id].end_date}
                onChange={(e) => setForm((prev) => ({ ...prev, [activePhase.id]: { ...prev[activePhase.id], end_date: e.target.value } }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Notes</label>
              <input
                type="text"
                value={form[activePhase.id].notes}
                onChange={(e) => setForm((prev) => ({ ...prev, [activePhase.id]: { ...prev[activePhase.id], notes: e.target.value } }))}
                placeholder="Optional..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-300 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => savePhase(activePhase)}
              disabled={loading === activePhase.id}
              className="rounded-lg bg-indigo-600 px-5 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading === activePhase.id ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => setOpen(null)}
              className="rounded-lg border border-slate-200 px-4 py-1.5 text-sm text-slate-500 hover:bg-white dark:border-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
