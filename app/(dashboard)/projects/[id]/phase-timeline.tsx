"use client";
// Powered By Vistech Force
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader, ChevronDown } from "lucide-react";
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
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "skipped", label: "Skipped" },
];

export function PhaseTimeline({ phases }: { phases: ProjectPhase[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, { status: string; start_date: string; end_date: string; notes: string }>>({});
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
    setOpen(phase.id);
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
        start_date: f.start_date ? new Date(f.start_date) : null,
        end_date: f.end_date ? new Date(f.end_date) : null,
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Project Phases</h3>
        <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{pct}% complete</span>
      </div>

      {/* Progress bar */}
      <div className="mb-5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-1.5 rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      {/* Phases */}
      <div className="flex items-start gap-0 overflow-x-auto pb-2">
        {phases.map((phase, i) => {
          const isCompleted = phase.status === "completed";
          const isActive = phase.status === "in_progress";
          const isSkipped = phase.status === "skipped";
          const isLast = i === phases.length - 1;
          const f = form[phase.id];

          return (
            <div key={phase.id} className="relative flex items-center">
              <div className="flex flex-col items-center">
                {/* Circle */}
                <button
                  onClick={() => openPhase(phase)}
                  disabled={loading === phase.id}
                  title={`Click to edit: ${phaseLabels[phase.phase_name]}`}
                  className="flex flex-col items-center gap-1.5 group outline-none"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all group-hover:scale-110 ${
                      isCompleted
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : isActive
                        ? "border-indigo-400 bg-indigo-50 text-indigo-600 ring-4 ring-indigo-100 dark:bg-indigo-900/30 dark:ring-indigo-900/40"
                        : isSkipped
                        ? "border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-600 dark:bg-slate-800"
                        : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 group-hover:border-indigo-300"
                    }`}
                  >
                    {loading === phase.id ? (
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                    ) : isCompleted ? (
                      <Check className="h-4 w-4" strokeWidth={3} />
                    ) : isActive ? (
                      <div className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                    ) : isSkipped ? (
                      <span className="text-[10px] font-bold">—</span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-300">{i + 1}</span>
                    )}
                  </div>
                  <span
                    className={`whitespace-nowrap text-[10px] font-medium ${
                      isCompleted
                        ? "text-indigo-600 dark:text-indigo-400"
                        : isActive
                        ? "text-slate-800 dark:text-slate-200"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {phaseLabels[phase.phase_name]}
                  </span>
                </button>

                {/* Popup */}
                {open === phase.id && f && (
                  <div
                    ref={popupRef}
                    className="absolute top-14 left-1/2 z-50 w-56 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                  >
                    <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {phaseLabels[phase.phase_name]}
                    </p>

                    {/* Status */}
                    <div className="mb-2">
                      <label className="mb-1 block text-[10px] text-slate-500">Status</label>
                      <div className="relative">
                        <select
                          value={f.status}
                          onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, status: e.target.value } }))}
                          className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {statusOptions.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="mb-2 grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="mb-1 block text-[10px] text-slate-500">Start</label>
                        <input
                          type="date"
                          value={f.start_date}
                          onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, start_date: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] text-slate-500">End</label>
                        <input
                          type="date"
                          value={f.end_date}
                          onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, end_date: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] text-slate-800 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="mb-3">
                      <label className="mb-1 block text-[10px] text-slate-500">Notes</label>
                      <textarea
                        rows={2}
                        value={f.notes}
                        onChange={(e) => setForm((prev) => ({ ...prev, [phase.id]: { ...f, notes: e.target.value } }))}
                        placeholder="Optional notes..."
                        className="w-full resize-none rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] text-slate-800 placeholder-slate-300 focus:border-indigo-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => savePhase(phase)}
                        disabled={loading === phase.id}
                        className="flex-1 rounded-lg bg-indigo-600 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {loading === phase.id ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={() => setOpen(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {!isLast && (
                <div
                  className={`mx-1 mb-5 h-0.5 w-6 shrink-0 rounded-full ${
                    isCompleted ? "bg-indigo-400" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-1 text-[10px] text-slate-400">Click on any phase to set status, dates &amp; notes</p>
    </div>
  );
}
