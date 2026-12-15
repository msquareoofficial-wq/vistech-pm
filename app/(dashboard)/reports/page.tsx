// Powered By Vistech Force
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { BarChart3, TrendingUp, Users, FolderOpen, CheckSquare, FileText, Clock, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const user = await requireAuth();

  const [
    totalProjects,
    activeProjects,
    deliveredProjects,
    overdueProjects,
    totalTasks,
    doneTasks,
    totalUsers,
    totalDocs,
    projectsByStatus,
    projectsByPriority,
    tasksByStatus,
    recentActivity,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: "active" } }),
    prisma.project.count({ where: { status: "delivered" } }),
    prisma.project.count({ where: { is_overdue: true } }),
    prisma.task.count(),
    prisma.task.count({ where: { status: "done" } }),
    prisma.user.count({ where: { is_active: true } }),
    prisma.document.count(),
    prisma.project.groupBy({ by: ["status"], _count: true }),
    prisma.project.groupBy({ by: ["priority"], _count: true }),
    prisma.task.groupBy({ by: ["status"], _count: true }),
    prisma.project.findMany({
      take: 5,
      orderBy: { created_at: "desc" },
      select: { id: true, name: true, status: true, priority: true, created_at: true, client_name: true },
    }),
  ]);

  const taskCompletion = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const deliveryRate = totalProjects > 0 ? Math.round((deliveredProjects / totalProjects) * 100) : 0;

  return (
    <DashboardLayout user={user} title="Reports">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Projects", value: totalProjects, icon: FolderOpen, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20" },
            { label: "Active Projects", value: activeProjects, icon: TrendingUp, color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
            { label: "Overdue", value: overdueProjects, icon: AlertTriangle, color: "text-red-600 bg-red-50 dark:bg-red-900/20" },
            { label: "Team Members", value: totalUsers, icon: Users, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className={`mb-3 w-fit rounded-lg p-2 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Progress Metrics */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Task Completion */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Task Completion</h3>
            </div>
            <div className="mb-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">{taskCompletion}%</span>
              <span className="text-sm text-slate-500">{doneTasks} / {totalTasks} tasks</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${taskCompletion}%` }} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {tasksByStatus.map((t) => (
                <div key={t.status} className="rounded-lg bg-slate-50 p-2 text-center dark:bg-slate-800">
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{t._count}</p>
                  <p className="text-xs text-slate-500 capitalize">{t.status.replace("_", " ")}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Project Delivery Rate */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Project Status Breakdown</h3>
            </div>
            <div className="space-y-3">
              {projectsByStatus.map((p) => {
                const pct = totalProjects > 0 ? Math.round((p._count / totalProjects) * 100) : 0;
                const colors: Record<string, string> = {
                  active: "bg-green-500",
                  pending: "bg-yellow-500",
                  delivered: "bg-blue-500",
                  overdue: "bg-red-500",
                  hold: "bg-slate-400",
                };
                return (
                  <div key={p.status}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="capitalize text-slate-700 dark:text-slate-300">{p.status}</span>
                      <span className="text-slate-500">{p._count} ({pct}%)</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${colors[p.status] ?? "bg-slate-500"}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Priority + Docs */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Priority Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Projects by Priority</h3>
            <div className="grid grid-cols-2 gap-3">
              {projectsByPriority.map((p) => {
                const colors: Record<string, string> = {
                  critical: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400",
                  high: "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
                  medium: "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
                  low: "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400",
                };
                return (
                  <div key={p.priority} className={`rounded-lg border p-3 ${colors[p.priority] ?? ""}`}>
                    <p className="text-2xl font-bold">{p._count}</p>
                    <p className="text-xs capitalize">{p.priority}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Quick Stats</h3>
            <div className="space-y-3">
              {[
                { label: "Total Documents Generated", value: totalDocs, icon: FileText },
                { label: "Delivery Rate", value: `${deliveryRate}%`, icon: TrendingUp },
                { label: "Avg Tasks per Project", value: totalProjects > 0 ? (totalTasks / totalProjects).toFixed(1) : "0", icon: CheckSquare },
                { label: "Active Team Members", value: totalUsers, icon: Users },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Icon className="h-4 w-4" />
                    {label}
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Recent Projects</h3>
          <div className="space-y-2">
            {recentActivity.map((p) => {
              const statusColors: Record<string, string> = {
                active: "bg-green-100 text-green-700",
                pending: "bg-yellow-100 text-yellow-700",
                delivered: "bg-blue-100 text-blue-700",
                overdue: "bg-red-100 text-red-700",
                hold: "bg-slate-100 text-slate-700",
              };
              return (
                <div key={p.id} className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.client_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[p.status] ?? ""}`}>
                      {p.status}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(p.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
