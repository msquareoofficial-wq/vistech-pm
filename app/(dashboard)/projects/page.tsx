// Powered By Vistech Force
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { canManageProjects } from "@/lib/auth";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Plus, AlertCircle, Clock } from "lucide-react";
import type { ProjectStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const statusConfig: Record<ProjectStatus, { label: string; variant: "warning" | "success" | "default" | "info" | "danger" }> = {
  pending: { label: "Pending", variant: "warning" },
  active: { label: "Active", variant: "success" },
  hold: { label: "On Hold", variant: "default" },
  delivered: { label: "Delivered", variant: "info" },
  overdue: { label: "Overdue", variant: "danger" },
};

export default async function ProjectsPage() {
  const user = await requireAuth();

  const projects = await prisma.project.findMany({
    orderBy: [{ is_overdue: "desc" }, { created_at: "desc" }],
    include: {
      members: { take: 4, include: { user: true } },
      _count: { select: { tasks: true, documents: true } },
    },
  });

  const canCreate = canManageProjects(user.role);

  return (
    <DashboardLayout user={user} title="Projects">
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {projects.length} project{projects.length !== 1 ? "s" : ""}
          </p>
          {canCreate && (
            <Link href="/projects/new">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                New Project
              </Button>
            </Link>
          )}
        </div>

        {/* Grid */}
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-20 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">No projects yet.</p>
            {canCreate && (
              <Link href="/projects/new" className="mt-3">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  Create Project
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const cfg = statusConfig[project.status];
              const isRed = project.is_overdue || project.status === "overdue";

              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className={`group hover:shadow-md transition-shadow ${isRed ? "border-red-200 dark:border-red-800" : ""}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            {isRed && (
                              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                            )}
                            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {project.name}
                            </h3>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {project.client_name}
                          </p>
                        </div>
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      </div>

                      {project.description && (
                        <p className="mt-3 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {project.description}
                        </p>
                      )}

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span>{project._count.tasks} tasks</span>
                          <span>{project._count.documents} docs</span>
                        </div>
                        {project.deadline && (
                          <div className={`flex items-center gap-1 text-xs ${isRed ? "text-red-500" : "text-slate-400"}`}>
                            <Clock className="h-3 w-3" />
                            {formatDate(project.deadline)}
                          </div>
                        )}
                      </div>

                      {project.budget_pkr > 0 && (
                        <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Budget</span>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {formatCurrency(project.budget_pkr, "PKR")}
                              </span>
                              <span className="text-slate-400">
                                {formatCurrency(project.budget_usd, "USD")}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {project.members.length > 0 && (
                        <div className="mt-3 flex items-center gap-1">
                          {project.members.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900"
                              title={m.user.name}
                            >
                              {m.user.name.charAt(0).toUpperCase()}
                            </div>
                          ))}
                          {project.members.length > 4 && (
                            <span className="text-xs text-slate-400">
                              +{project.members.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

