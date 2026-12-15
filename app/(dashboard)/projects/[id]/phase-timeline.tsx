"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Circle, Loader } from "lucide-react";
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

export function PhaseTimeline({ phases }: { phases: ProjectPhase[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function togglePhase(phase: ProjectPhase) {
    const next =
      phase.status === "completed"
        ? "not_started"
        : phase.status === "not_started"
        ? "in_progress"
        : "completed";

    setLoading(phase.id);
    await fetch(`/api/phases/${phase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLoading(null);
    router.refresh();
  }

  const completed = phases.filter((p) => p.status === "completed").length;
  const pct = phases.length > 0 ? Math.round((completed / phases.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Project Phases
        </h3>
        <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          {pct}% complete
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-1.5 rounded-full bg-indigo-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Phases */}
      <div className="flex items-center gap-0 overflow-x-auto pb-1">
        {phases.map((phase, i) => {
          const isCompleted = phase.status === "completed";
          const isActive = phase.status === "in_progress";
          const isLast = i === phases.length - 1;

          return (
            <div key={phase.id} className="flex items-center">
              <button
                onClick={() => togglePhase(phase)}
                disabled={loading === phase.id}
                className="flex flex-col items-center gap-1.5 group"
                title={`Click to advance: ${phaseLabels[phase.phase_name]}`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                    isCompleted
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : isActive
                      ? "border-indigo-400 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30"
                      : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 group-hover:border-indigo-300"
                  }`}
                >
                  {loading === phase.id ? (
                    <Loader className="h-3.5 w-3.5 animate-spin" />
                  ) : isCompleted ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : isActive ? (
                    <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                  ) : (
                    <Circle className="h-3 w-3" />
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
              {!isLast && (
                <div
                  className={`mx-1 h-0.5 w-6 shrink-0 rounded-full ${
                    isCompleted ? "bg-indigo-400" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
