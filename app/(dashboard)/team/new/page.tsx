"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Send } from "lucide-react";

const roles = [
  { label: "Production Head", value: "production_head" },
  { label: "IT Head", value: "it_head" },
  { label: "Creative Head", value: "creative_head" },
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Social Media Manager", value: "smm" },
  { label: "Marketer", value: "marketer" },
  { label: "Admin", value: "admin" },
];

export default function InviteMemberPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("developer");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/team/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });

    if (res.ok) {
      setSent(true);
    } else {
      const data = await res.json();
      setError(data.error || "Failed to send invite.");
      setLoading(false);
    }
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
                An invite email has been sent to <strong>{email}</strong>.<br />
                They will set their name, designation, and photo when they join.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => { setSent(false); setEmail(""); }}>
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
    <div className="mx-auto max-w-md space-y-6 p-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Invite Team Member</h1>
        <p className="text-sm text-slate-500">They will receive an email to set up their profile.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader><CardTitle>Send Invite</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </label>
              <input
                type="email"
                required
                placeholder="ahmed@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <Select
              label="Role"
              options={roles}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" loading={loading}>
                <Send className="mr-1.5 h-4 w-4" />
                Send Invite
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
