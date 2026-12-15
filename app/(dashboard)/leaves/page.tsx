// Powered By Vistech Force
import { requireAuth, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { LeavesClient } from "./leaves-client";

export const dynamic = "force-dynamic";

export default async function LeavesPage() {
  const user = await requireAuth();
  const admin = isAdmin(user.role);

  const leaves = await prisma.leaveCalendar.findMany({
    where: admin ? {} : { user_id: user.id },
    include: { user: { select: { id: true, name: true, role: true } } },
    orderBy: { created_at: "desc" },
  });

  const teamMembers = admin
    ? await prisma.user.findMany({ where: { is_active: true }, select: { id: true, name: true, role: true } })
    : [];

  const serialized = leaves.map((l) => ({
    ...l,
    start_date: l.start_date.toISOString(),
    end_date: l.end_date.toISOString(),
    created_at: l.created_at.toISOString(),
    user: { ...l.user, role: l.user.role as string },
  }));

  return (
    <DashboardLayout user={user} title="Leave Calendar">
      <LeavesClient leaves={serialized} user={user} isAdmin={admin} teamMembers={teamMembers} />
    </DashboardLayout>
  );
}
