// Powered By Vistech Force
import { requireRole } from "@/lib/auth";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { NewProjectForm } from "./form";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const user = await requireRole([
    "admin",
    "production_head",
    "it_head",
    "creative_head",
  ]);

  return (
    <DashboardLayout user={user} title="New Project">
      <NewProjectForm userId={user.id} />
    </DashboardLayout>
  );
}

