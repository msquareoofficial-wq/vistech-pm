"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mail, Send, UserPlus } from "lucide-react";

const roles = [
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Social Media Manager", value: "smm" },
  { label: "Marketer", value: "marketer" },
  { label: "Production Head", value: "production_head" },
  { label: "IT Head", value: "it_head" },
  { label: "Creative Head", value: "creative_head" },
  { label: "Admin", value: "admin" },
];

export default function AddMemberPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"invite" | "create">("invite");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // Invite form
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("developer");

  // Direct create form
  const [form, setForm] = useState({
    name: "", email: "", password: "", role: "developer",
    phone: "", department: "", hourly_rate_pkr: "3500", hourly_rate_usd: "12.5",
  });
  function set(f: string, v: string) { setForm((p) => ({ ...p, [f]: v })); }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/team/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    });
    if (res.ok) { setSent(true); }
    else { const d = await res.json(); setError(d.error || "Failed"); setLoading(false); }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { router.push("/team"); router.refresh(); }
    else { const d = await res.json(); setError(d.error || "Failed"); setLoading(false); }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md space-y-6 p-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <Send className="h-7 w-7 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-center">
              <h2 className="font-semibold text-slate-900 dark:text-white">Invite Sent!</h2>
              <p className="mt-1 text-sm text-slate-500">
                Invite email sent to <strong>{inviteEmail}</strong>.<br />
                They will set their name, designation, and photo when they join.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => { setSent(false); setInviteEmail(""); }}>
                Invite Another
              </Button>
              <Button onClick={() => { router.push("/team"); router.refresh(); }}>
                Back to Team
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 p-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Add Team Member</h1>
        <p className="text-sm text-slate-500">Invite by email or create account directly.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {([
          { key: "invite", label: "Invite by Email", icon: Mail },
          { key: "create", label: "Create Directly", icon: UserPlus },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setError(""); }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors ${
              tab === key
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Invite Tab */}
      {tab === "invite" && (
        <form onSubmit={handleInvite}>
          <Card>
            <CardHeader><CardTitle>Send Invite Email</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400">
                Member will receive an email to set their name, designation, and profile photo.
              </p>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Mail className="h-3.5 w-3.5" /> Email Address
                </label>
                <input
                  type="email" required
                  placeholder="ahmed@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <Select label="Role" options={roles} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} />
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">{error}</p>}
              <div className="flex justify-end gap-3 pt-1">
                <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" loading={loading}>
                  <Send className="mr-1.5 h-4 w-4" /> Send Invite
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}

      {/* Create Tab */}
      {tab === "create" && (
        <form onSubmit={handleCreate}>
          <Card>
            <CardHeader><CardTitle>Create Account</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Full Name" placeholder="Ahmed Khan" value={form.name} onChange={(e) => set("name", e.target.value)} required />
                <Select label="Role" options={roles} value={form.role} onChange={(e) => set("role", e.target.value)} />
              </div>
              <Input label="Email" type="email" placeholder="ahmed@vistechforce.com" value={form.email} onChange={(e) => set("email", e.target.value)} required />
              <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={8} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Phone" placeholder="+92 300 1234567" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                <Input label="Designation" placeholder="Senior Developer" value={form.department} onChange={(e) => set("department", e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Hourly Rate (PKR)" type="number" value={form.hourly_rate_pkr} onChange={(e) => set("hourly_rate_pkr", e.target.value)} />
                <Input label="Hourly Rate (USD)" type="number" step="0.5" value={form.hourly_rate_usd} onChange={(e) => set("hourly_rate_usd", e.target.value)} />
              </div>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">{error}</p>}
              <div className="flex justify-end gap-3 pt-1">
                <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" loading={loading}>
                  <UserPlus className="mr-1.5 h-4 w-4" /> Create Member
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
