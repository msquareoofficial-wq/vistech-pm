"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Plus, Check, X, Trash2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Leave = {
  id: string;
  leave_type: string;
  status: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  user: { id: string; name: string; role: string };
};

type User = { id: string; name: string; role: string };

const LEAVE_COLORS: Record<string, string> = {
  annual: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  sick: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  casual: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  public_holiday: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

function days(start: string, end: string) {
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

export function LeavesClient({
  leaves,
  user,
  isAdmin,
  teamMembers,
}: {
  leaves: Leave[];
  user: User;
  isAdmin: boolean;
  teamMembers: User[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    start_date: "",
    end_date: "",
    leave_type: "annual",
    reason: "",
  });
  const [filter, setFilter] = useState("all");

  async function applyLeave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/leaves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    setForm({ start_date: "", end_date: "", leave_type: "annual", reason: "" });
    setLoading(false);
    router.refresh();
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/leaves/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function deleteLeave(id: string) {
    await fetch(`/api/leaves/${id}`, { method: "DELETE" });
    router.refresh();
  }

  const filtered = filter === "all" ? leaves : leaves.filter((l) => l.status === filter);

  const stats = {
    pending: leaves.filter((l) => l.status === "pending").length,
    approved: leaves.filter((l) => l.status === "approved").length,
    total_days: leaves
      .filter((l) => l.status === "approved" && l.user.id === user.id)
      .reduce((acc, l) => acc + days(l.start_date, l.end_date), 0),
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-600" },
          { label: "Approved", value: stats.approved, icon: Check, color: "text-green-600" },
          { label: "My Approved Days", value: stats.total_days, icon: Calendar, color: "text-blue-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
              </div>
              <Icon className={`h-8 w-8 ${color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {["all", "pending", "approved", "rejected"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus className="mr-1 h-4 w-4" />
          Apply Leave
        </Button>
      </div>

      {/* Apply Form */}
      {showForm && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-800 dark:bg-indigo-900/20">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Apply for Leave</h3>
          <form onSubmit={applyLeave} className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Start Date</label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">End Date</label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Leave Type</label>
              <select
                value={form.leave_type}
                onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              >
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
                <option value="public_holiday">Public Holiday</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Reason</label>
              <input
                type="text"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Optional reason"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="col-span-2 flex gap-2">
              <Button type="submit" size="sm" loading={loading}>Submit</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {/* Leave List */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white py-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <Calendar className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-slate-500">No leave requests found</p>
          </div>
        )}
        {filtered.map((leave) => (
          <div key={leave.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400">
                  {leave.user.name[0]}
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">{leave.user.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(leave.start_date).toLocaleDateString()} —{" "}
                    {new Date(leave.end_date).toLocaleDateString()} ({days(leave.start_date, leave.end_date)} days)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${LEAVE_COLORS[leave.leave_type]}`}>
                  {leave.leave_type.replace("_", " ")}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[leave.status]}`}>
                  {leave.status}
                </span>
                {isAdmin && leave.status === "pending" && (
                  <>
                    <button
                      onClick={() => updateStatus(leave.id, "approved")}
                      className="rounded-lg bg-green-100 p-1.5 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateStatus(leave.id, "rejected")}
                      className="rounded-lg bg-red-100 p-1.5 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                {leave.user.id === user.id && leave.status === "pending" && (
                  <button
                    onClick={() => deleteLeave(leave.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            {leave.reason && (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">"{leave.reason}"</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
