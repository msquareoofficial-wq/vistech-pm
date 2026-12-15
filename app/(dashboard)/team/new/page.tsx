"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const roles = [
  { label: "Admin", value: "admin" },
  { label: "Production Head", value: "production_head" },
  { label: "IT Head", value: "it_head" },
  { label: "Creative Head", value: "creative_head" },
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Social Media Manager", value: "smm" },
  { label: "Marketer", value: "marketer" },
];

export default function AddMemberPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "developer",
    phone: "",
    department: "",
    hourly_rate_pkr: "3500",
    hourly_rate_usd: "12.5",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      router.push("/team");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Failed to create member.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Add Team Member
        </h1>
        <p className="text-sm text-slate-500">
          Create an account for a new member.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Member Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Full Name"
                placeholder="Ahmed Khan"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
              />
              <Select
                label="Role"
                options={roles}
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
              />
            </div>

            <Input
              label="Email"
              type="email"
              placeholder="ahmed@visteachforce.com"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="Min 8 characters"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              required
              minLength={8}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Phone"
                placeholder="+92 300 1234567"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
              <Input
                label="Department"
                placeholder="Engineering"
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Hourly Rate (PKR)"
                type="number"
                value={form.hourly_rate_pkr}
                onChange={(e) => set("hourly_rate_pkr", e.target.value)}
              />
              <Input
                label="Hourly Rate (USD)"
                type="number"
                step="0.5"
                value={form.hourly_rate_usd}
                onChange={(e) => set("hourly_rate_usd", e.target.value)}
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add Member
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
