"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { UserPlus, X } from "lucide-react";
import { getInitials } from "@/lib/utils";
import type { ProjectMember, User } from "@prisma/client";

type MemberWithUser = ProjectMember & { user: User };

const avatarColors = [
  "bg-indigo-500", "bg-purple-500", "bg-emerald-500", "bg-amber-500",
  "bg-pink-500", "bg-cyan-500", "bg-orange-500", "bg-blue-500",
];

export function ProjectMembers({
  members,
  projectId,
  allUsers,
}: {
  members: MemberWithUser[];
  projectId: string;
  allUsers: User[];
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(false);

  const memberIds = members.map((m) => m.user_id);
  const available = allUsers.filter((u) => !memberIds.includes(u.id));

  async function addMember() {
    if (!selectedUserId) return;
    setLoading(true);
    await fetch(`/api/projects/${projectId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: selectedUserId }),
    });
    setLoading(false);
    setAdding(false);
    setSelectedUserId("");
    router.refresh();
  }

  async function removeMember(memberId: string) {
    await fetch(`/api/projects/${projectId}/members/${memberId}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Team ({members.length})</CardTitle>
          {available.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAdding(!adding)}
            >
              <UserPlus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {adding && (
          <div className="mb-4 flex gap-2">
            <Select
              options={available.map((u) => ({
                label: `${u.name} (${u.role.replace(/_/g, " ")})`,
                value: u.id,
              }))}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="flex-1"
            />
            <Button size="sm" onClick={addMember} loading={loading}>
              Add
            </Button>
          </div>
        )}

        <div className="space-y-2">
          {members.map((m, i) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${avatarColors[i % avatarColors.length]}`}
                >
                  {getInitials(m.user.name)}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {m.user.name}
                  </p>
                  <p className="text-xs capitalize text-slate-400">
                    {m.user.role.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeMember(m.id)}
                className="rounded p-1 text-slate-300 hover:bg-red-50 hover:text-red-500 dark:text-slate-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {members.length === 0 && (
            <p className="py-4 text-center text-xs text-slate-400">
              No members assigned yet.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
