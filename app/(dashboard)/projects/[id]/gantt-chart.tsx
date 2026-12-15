"use client";
// Powered By Vistech Force
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Phase = {
  id: string;
  name: string;
  status: string;
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
};

const PHASE_LABELS: Record<string, string> = {
  discovery: "Discovery",
  scope_lock: "Scope Lock",
  wireframing: "Wireframing",
  figma_design: "Figma Design",
  alpha: "Alpha",
  beta: "Beta",
  uat: "UAT",
  delivered: "Delivered",
};

const STATUS_COLORS: Record<string, { bar: string; text: string }> = {
  completed: { bar: "bg-green-500", text: "text-green-700 dark:text-green-400" },
  in_progress: { bar: "bg-indigo-500", text: "text-indigo-700 dark:text-indigo-400" },
  not_started: { bar: "bg-slate-300 dark:bg-slate-600", text: "text-slate-500" },
  skipped: { bar: "bg-slate-200 dark:bg-slate-700", text: "text-slate-400" },
};

function getWeeks(start: Date, end: Date) {
  const weeks: Date[] = [];
  const cur = new Date(start);
  cur.setDate(cur.getDate() - cur.getDay());
  while (cur <= end) {
    weeks.push(new Date(cur));
    cur.setDate(cur.getDate() + 7);
  }
  return weeks;
}

function pct(date: Date, start: Date, total: number) {
  return Math.max(0, Math.min(100, ((date.getTime() - start.getTime()) / total) * 100));
}

export function GanttChart({ phases, projectStart, projectEnd }: { phases: Phase[]; projectStart?: string | null; projectEnd?: string | null }) {
  const phasesWithDates = phases.filter((p) => p.planned_start && p.planned_end);

  const allDates = phasesWithDates.flatMap((p) => [
    new Date(p.planned_start!),
    new Date(p.planned_end!),
    p.actual_start ? new Date(p.actual_start) : null,
    p.actual_end ? new Date(p.actual_end) : null,
  ]).filter(Boolean) as Date[];

  if (projectStart) allDates.push(new Date(projectStart));
  if (projectEnd) allDates.push(new Date(projectEnd));

  const hasData = allDates.length > 0;

  const rangeStart = hasData ? new Date(Math.min(...allDates.map((d) => d.getTime()))) : new Date();
  const rangeEnd = hasData ? new Date(Math.max(...allDates.map((d) => d.getTime()))) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  rangeStart.setDate(rangeStart.getDate() - 7);
  rangeEnd.setDate(rangeEnd.getDate() + 7);

  const totalMs = rangeEnd.getTime() - rangeStart.getTime();
  const weeks = getWeeks(rangeStart, rangeEnd);

  const today = new Date();
  const todayPct = pct(today, rangeStart, totalMs);

  if (!hasData) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Gantt Chart</h3>
        <div className="flex h-32 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">
          <p className="text-sm text-slate-400">Set planned dates on phases to see Gantt chart</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Gantt Chart</h3>
      <div className="overflow-x-auto">
        <div style={{ minWidth: 600 }}>
          {/* Week headers */}
          <div className="flex border-b border-slate-100 pb-2 dark:border-slate-800">
            <div className="w-32 shrink-0 text-xs font-medium text-slate-500">Phase</div>
            <div className="relative flex-1">
              <div className="flex">
                {weeks.map((w, i) => (
                  <div key={i} className="flex-1 text-center text-xs text-slate-400">
                    {w.toLocaleDateString("en", { month: "short", day: "numeric" })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Phase rows */}
          <div className="space-y-2 pt-3">
            {phases.map((phase) => {
              const colors = STATUS_COLORS[phase.status] ?? STATUS_COLORS.not_started;
              const hasPlanned = phase.planned_start && phase.planned_end;
              const hasActual = phase.actual_start;

              const plannedLeft = hasPlanned ? pct(new Date(phase.planned_start!), rangeStart, totalMs) : 0;
              const plannedWidth = hasPlanned
                ? pct(new Date(phase.planned_end!), rangeStart, totalMs) - plannedLeft
                : 0;

              const actualLeft = hasActual ? pct(new Date(phase.actual_start!), rangeStart, totalMs) : 0;
              const actualEnd = phase.actual_end ? new Date(phase.actual_end) : new Date();
              const actualWidth = hasActual ? pct(actualEnd, rangeStart, totalMs) - actualLeft : 0;

              return (
                <div key={phase.id} className="flex items-center gap-2">
                  <div className="w-32 shrink-0">
                    <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                      {PHASE_LABELS[phase.name] ?? phase.name}
                    </p>
                    <p className={`text-xs capitalize ${colors.text}`}>{phase.status.replace("_", " ")}</p>
                  </div>
                  <div className="relative flex-1 h-8">
                    {/* Grid lines */}
                    <div className="absolute inset-0 flex">
                      {weeks.map((_, i) => (
                        <div key={i} className="flex-1 border-l border-slate-100 dark:border-slate-800" />
                      ))}
                    </div>

                    {/* Planned bar */}
                    {hasPlanned && (
                      <div
                        className="absolute top-1 h-2.5 rounded-full opacity-30"
                        style={{ left: `${plannedLeft}%`, width: `${Math.max(plannedWidth, 0.5)}%`, backgroundColor: "#6366f1" }}
                        title="Planned"
                      />
                    )}

                    {/* Actual bar */}
                    {hasActual && (
                      <div
                        className={`absolute bottom-1 h-2.5 rounded-full ${colors.bar}`}
                        style={{ left: `${actualLeft}%`, width: `${Math.max(actualWidth, 0.5)}%` }}
                        title="Actual"
                      />
                    )}

                    {/* Today line */}
                    {todayPct > 0 && todayPct < 100 && (
                      <div
                        className="absolute top-0 h-full w-px bg-red-400"
                        style={{ left: `${todayPct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-8 rounded-full bg-indigo-400 opacity-30" />
              <span className="text-xs text-slate-500">Planned</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-8 rounded-full bg-indigo-500" />
              <span className="text-xs text-slate-500">Actual</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-px bg-red-400" />
              <span className="text-xs text-slate-500">Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
