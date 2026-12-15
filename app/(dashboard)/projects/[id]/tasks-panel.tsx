"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Check } from "lucide-react";
import type { Task, User } from "@prisma/client";

type TaskWithUser = Task & { assignee: User | null };

const statusVariant: Record<string, "default" | "info" | "warning" | "success" | "danger"> = {
  todo: "default",
  in_progress: "info",
  review: "warning",
  done: "success",
  blocked: "danger",
};

export function TasksPanel({
  tasks,
  projectId,
  currentUserId,
  teamMembers,
}: {
  tasks: TaskWithUser[];
  projectId: string;
  currentUserId: string;
  teamMembers: User[];
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function addTask() {
    if (!title.trim()) return;
    setLoading(true);
    await fetch(`/api/projects/${projectId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, created_by: currentUserId }),
    });
    setTitle("");
    setAdding(false);
    setLoading(false);
    router.refresh();
  }

  async function toggleDone(task: TaskWithUser) {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: task.status === "done" ? "todo" : "done" }),
    });
    router.refresh();
  }

  const open = tasks.filter((t) => t.status !== "done");
  const done = tasks.filter((t) => t.status === "done");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            Tasks
            <span className="ml-2 text-sm font-normal text-slate-400">
              {done.length}/{tasks.length} done
            </span>
          </CardTitle>
          <Button size="sm" variant="secondary" onClick={() => setAdding(!adding)}>
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {adding && (
          <div className="mb-4 flex gap-2">
            <Input
              placeholder="Task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              className="flex-1"
            />
            <Button size="sm" onClick={addTask} loading={loading}>
              Add
            </Button>
          </div>
        )}

        {tasks.length === 0 && !adding && (
          <p className="py-6 text-center text-sm text-slate-400">
            No tasks yet. Add the first one.
          </p>
        )}

        <div className="space-y-1">
          {open.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <button
                onClick={() => toggleDone(task)}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 hover:border-indigo-400 dark:border-slate-600"
              />
              <span className="flex-1 text-sm text-slate-700 dark:text-slate-300">
                {task.title}
              </span>
              {task.assignee && (
                <span className="text-xs text-slate-400">{task.assignee.name.split(" ")[0]}</span>
              )}
              <Badge variant={statusVariant[task.status]}>{task.status.replace(/_/g, " ")}</Badge>
            </div>
          ))}

          {done.length > 0 && (
            <>
              <p className="mt-3 px-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                Completed ({done.length})
              </p>
              {done.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 opacity-50"
                >
                  <button
                    onClick={() => toggleDone(task)}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-indigo-400 bg-indigo-500"
                  >
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </button>
                  <span className="flex-1 text-sm text-slate-500 line-through dark:text-slate-500">
                    {task.title}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
