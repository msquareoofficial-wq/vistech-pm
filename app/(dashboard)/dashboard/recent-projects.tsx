// Powered By Vistech Force
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import type { Project, ProjectMember, User } from "@prisma/client";

type ProjectWithMembers = Project & {
  members: (ProjectMember & { user: User })[];
  _count: { tasks: number };
};

const statusConfig = {
  pending: { label: "Pending", variant: "warning" as const },
  active: { label: "Active", variant: "success" as const },
  hold: { label: "On Hold", variant: "default" as const },
  delivered: { label: "Delivered", variant: "info" as const },
  overdue: { label: "Overdue", variant: "danger" as const },
};

export function RecentProjects({ projects }: { projects: ProjectWithMembers[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Projects</CardTitle>
          <Link
            href="/projects"
            className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View all
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {projects.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No projects yet. Create your first project.
          </p>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => {
              const cfg = statusConfig[project.status] ?? statusConfig.pending;
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition-colors dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-3">
                    {project.is_overdue && (
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {project.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {project.client_name} · {project._count.tasks} tasks
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {project.deadline && (
                      <span className="hidden text-xs text-slate-400 sm:block">
                        Due {formatDate(project.deadline)}
                      </span>
                    )}
                    <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
