// Powered By Vistech Force
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import type { Estimate } from "@prisma/client";

export function EstimatePanel({ estimate }: { estimate: Estimate }) {
  const breakdown = [
    { label: "Frontend", hours: estimate.frontend_hours, color: "bg-blue-500" },
    { label: "Backend", hours: estimate.backend_hours, color: "bg-indigo-500" },
    { label: "Database", hours: estimate.database_hours, color: "bg-purple-500" },
    { label: "Design", hours: estimate.design_hours, color: "bg-pink-500" },
    { label: "QA", hours: estimate.qa_hours, color: "bg-amber-500" },
    { label: "PM", hours: estimate.pm_hours, color: "bg-emerald-500" },
  ];

  const total = estimate.total_hours || 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          AI Estimate
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-900/20">
            <p className="text-xs text-indigo-600 dark:text-indigo-400">Total Hours</p>
            <p className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
              {estimate.total_hours}h
            </p>
            <p className="text-xs text-indigo-500">{estimate.timeline_weeks} weeks</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/20">
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Cost</p>
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              {formatCurrency(estimate.cost_pkr, "PKR")}
            </p>
            <p className="text-xs text-emerald-500">
              {formatCurrency(estimate.cost_usd, "USD")}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {breakdown.map(({ label, hours, color }) => {
            if (!hours) return null;
            const pct = Math.round((hours / total) * 100);
            return (
              <div key={label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">{label}</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {hours}h
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-1.5 rounded-full ${color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
