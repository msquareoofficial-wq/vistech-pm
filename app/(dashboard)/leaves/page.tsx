// Powered By Vistech Force
import { requireAuth, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { LeavesClient } from "./leaves-client";

export const dynamic = "force-dynamic";

export default async function LeavesPage() {
  const user = await requireAuth();
  const admin = await isAdmin();

  const leaves = await prisma.leaveCalendar.findMany({
    where: admin ? {} : { user_id: user.id },
    include: { user: { select: { id: true, name: true, role: true } } },
    orderBy: { created_at: "desc" },
  });

  const teamMembers = admin
    ? await prisma.user.findMany({ where: { is_active: true }, select: { id: true, name: true, role: true } })
    : [];

  return (
    <DashboardLayout user={user} title="Leave Calendar">
      <LeavesClient leaves={leaves} user={user} isAdmin={admin} teamMembers={teamMembers} />
    </DashboardLayout>
  );
}
