// Powered By Vistech Force
import { requireAuth, canManageTeam } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Plus, Mail, Phone } from "lucide-react";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const roleColors: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  production_head: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  it_head: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  creative_head: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  developer: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  designer: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  smm: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  marketer: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
};

const avatarColors = [
  "bg-indigo-500",
  "bg-purple-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-blue-500",
];

export default async function TeamPage() {
  const user = await requireAuth();
  const canManage = canManageTeam(user.role);

  const members = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { project_members: true },
      },
    },
  });

  return (
    <DashboardLayout user={user} title="Team">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {members.length} member{members.length !== 1 ? "s" : ""}
          </p>
          {canManage && (
            <Link href="/team/new">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Member
              </Button>
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member, i) => (
            <Card key={member.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold text-white ${member.avatar_url ? "" : avatarColors[i % avatarColors.length]}`}>
                    {member.avatar_url ? (
                      <img src={member.avatar_url} alt={member.name} className="h-full w-full object-cover" />
                    ) : (
                      getInitials(member.name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </p>
                    {member.department && (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{member.department}</p>
                    )}
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${roleColors[member.role] ?? ""}`}
                    >
                      {member.role.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  {member.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Phone className="h-3 w-3 shrink-0" />
                      <span>{member.phone}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {member._count.project_members} project
                    {member._count.project_members !== 1 ? "s" : ""}
                  </span>
                  <span
                    className={`inline-flex h-2 w-2 rounded-full ${member.is_active ? "bg-emerald-500" : "bg-slate-300"}`}
                    title={member.is_active ? "Active" : "Inactive"}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {members.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-20 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">No team members yet.</p>
            {canManage && (
              <Link href="/team/new" className="mt-3">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  Add First Member
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

