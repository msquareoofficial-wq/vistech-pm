"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { formatDate, formatCurrency } from "@/lib/utils";
import { AlertCircle, Calendar, DollarSign, Clock } from "lucide-react";
import type { Project, ProjectPhase, ProjectMember, Estimate, User } from "@prisma/client";

type FullProject = Project & {
  phases: ProjectPhase[];
  members: (ProjectMember & { user: User })[];
  estimates: Estimate[];
  creator: User;
};

const statusOptions = [
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "On Hold", value: "hold" },
  { label: "Delivered", value: "delivered" },
];

const statusVariant: Record<string, "warning" | "success" | "default" | "info" | "danger"> = {
  pending: "warning",
  active: "success",
  hold: "default",
  delivered: "info",
  overdue: "danger",
};

export function ProjectHeader({
  project,
  currentUser,
}: {
  project: FullProject;
  currentUser: User;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(project.status);
  const [saving, setSaving] = useState(false);

  const canEdit = ["admin", "production_head", "it_head", "creative_head"].includes(
    currentUser.role
  );

  async function updateStatus(val: string) {
    setSaving(true);
    await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: val }),
    });
    setStatus(val as typeof status);
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            {project.is_overdue && (
              <AlertCircle className="h-5 w-5 text-red-500" />
            )}
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {project.name}
            </h2>
            <Badge variant={statusVariant[status] ?? "default"} className="capitalize">
              {status.replace(/_/g, " ")}
            </Badge>
            {project.is_overdue && (
              <Badge variant="danger">Overdue</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Client: <span className="font-medium text-slate-700 dark:text-slate-300">{project.client_name}</span>
            {project.client_email && (
              <span className="ml-2 text-slate-400">· {project.client_email}</span>
            )}
          </p>
          {project.description && (
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {project.description}
            </p>
          )}
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <Select
              options={statusOptions}
              value={status}
              onChange={(e) => updateStatus(e.target.value)}
              className="w-36"
            />
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <div>
            <p className="text-xs text-slate-500">Start</p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {project.start_date ? formatDate(project.start_date) : "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className={`h-4 w-4 ${project.is_overdue ? "text-red-500" : "text-slate-400"}`} />
          <div>
            <p className="text-xs text-slate-500">Deadline</p>
            <p className={`text-sm font-medium ${project.is_overdue ? "text-red-600 dark:text-red-400" : "text-slate-800 dark:text-slate-200"}`}>
              {project.deadline ? formatDate(project.deadline) : "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-slate-400" />
          <div>
            <p className="text-xs text-slate-500">Budget (PKR)</p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {project.budget_pkr > 0 ? formatCurrency(project.budget_pkr, "PKR") : "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-slate-400" />
          <div>
            <p className="text-xs text-slate-500">Budget (USD)</p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {project.budget_usd > 0 ? formatCurrency(project.budget_usd, "USD") : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
