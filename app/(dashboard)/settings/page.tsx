// Powered By Vistech Force
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SettingsClient } from "./settings-client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireAuth();

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, role: true, phone: true, department: true, hourly_rate_pkr: true, hourly_rate_usd: true, avatar_url: true },
  });

  return (
    <DashboardLayout user={user} title="Settings">
      <SettingsClient profile={profile!} />
    </DashboardLayout>
  );
}
