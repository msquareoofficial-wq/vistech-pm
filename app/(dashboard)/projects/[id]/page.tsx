// Powered By Vistech Force
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { ProjectHeader } from "./project-header";
import { PhaseTimeline } from "./phase-timeline";
import { ProjectMembers } from "./project-members";
import { EstimatePanel } from "./estimate-panel";
import { DocumentsPanel } from "./documents-panel";
import { TasksPanel } from "./tasks-panel";
import { GanttChart } from "./gantt-chart";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireAuth();

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      phases: { orderBy: { order_index: "asc" } },
      members: { include: { user: true } },
      estimates: { orderBy: { created_at: "desc" }, take: 1 },
      documents: { orderBy: { created_at: "desc" } },
      tasks: {
        orderBy: { created_at: "desc" },
        include: { assignee: true },
      },
      creator: true,
    },
  });

  if (!project) notFound();

  const teamMembers = await prisma.user.findMany({
    where: { is_active: true },
    orderBy: { name: "asc" },
  });

  return (
    <DashboardLayout user={user} title={project.name}>
      <div className="space-y-6">
        <ProjectHeader project={project} currentUser={user} />
        <PhaseTimeline phases={project.phases} />
        <GanttChart phases={project.phases} projectStart={project.start_date?.toISOString()} projectEnd={project.end_date?.toISOString()} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <TasksPanel
              tasks={project.tasks}
              projectId={project.id}
              currentUserId={user.id}
              teamMembers={teamMembers}
            />
            <DocumentsPanel
              documents={project.documents}
              projectId={project.id}
              projectName={project.name}
            />
          </div>
          <div className="space-y-6">
            <ProjectMembers
              members={project.members}
              projectId={project.id}
              allUsers={teamMembers}
            />
            {project.estimates[0] && (
              <EstimatePanel estimate={project.estimates[0]} />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
