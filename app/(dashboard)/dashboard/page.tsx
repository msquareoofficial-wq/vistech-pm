// Powered By Vistech Force
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DashboardStats } from "./stats";
import { RecentProjects } from "./recent-projects";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireAuth();

  const [totalProjects, activeProjects, overdueProjects, teamCount, recentProjects] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: "active" } }),
      prisma.project.count({ where: { is_overdue: true } }),
      prisma.user.count({ where: { is_active: true } }),
      prisma.project.findMany({
        take: 5,
        orderBy: { created_at: "desc" },
        include: {
          members: { include: { user: true } },
          _count: { select: { tasks: true } },
        },
      }),
    ]);

  return (
    <DashboardLayout user={user} title="Dashboard">
      <div className="space-y-6">
        <DashboardStats
          total={totalProjects}
          active={activeProjects}
          overdue={overdueProjects}
          team={teamCount}
        />
        <RecentProjects projects={recentProjects} />
      </div>
    </DashboardLayout>
  );
}

