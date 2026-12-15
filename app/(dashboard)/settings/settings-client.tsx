"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Phone, Building2, DollarSign, Save, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

type Profile = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  department: string | null;
  hourly_rate_pkr: number;
  hourly_rate_usd: number;
  avatar_url: string | null;
};

export function SettingsClient({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone ?? "",
    department: profile.department ?? "",
    hourly_rate_pkr: profile.hourly_rate_pkr,
    hourly_rate_usd: profile.hourly_rate_usd,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaved(true);
    setLoading(false);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  }

  const ROLE_LABELS: Record<string, string> = {
    admin: "Administrator",
    production_head: "Production Head",
    it_head: "IT Head",
    creative_head: "Creative Head",
    developer: "Developer",
    designer: "Designer",
    smm: "Social Media Manager",
    marketer: "Marketing Specialist",
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Profile Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
            {form.name[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{form.name}</h2>
            <p className="text-sm text-slate-500">{profile.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Shield className="h-3 w-3" />
              {ROLE_LABELS[profile.role] ?? profile.role}
            </span>
          </div>
        </div>

        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <User className="h-3.5 w-3.5" /> Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <Phone className="h-3.5 w-3.5" /> Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 0000000"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <Building2 className="h-3.5 w-3.5" /> Department
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g. Development, Design, Marketing"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
              <DollarSign className="h-4 w-4" /> Hourly Rates
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Rate (PKR/hr)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">PKR</span>
                  <input
                    type="number"
                    min={0}
                    value={form.hourly_rate_pkr}
                    onChange={(e) => setForm({ ...form, hourly_rate_pkr: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-12 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Rate (USD/hr)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">USD</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={form.hourly_rate_usd}
                    onChange={(e) => setForm({ ...form, hourly_rate_usd: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-12 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={loading}>
              <Save className="mr-1.5 h-4 w-4" />
              {saved ? "Saved!" : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>

      {/* System Info */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">System Info</h3>
        <div className="space-y-2 text-sm">
          {[
            { label: "Platform", value: "Vistech Force — Project OS" },
            { label: "Version", value: "1.0.0" },
            { label: "Built With", value: "Next.js 16, Supabase, Prisma" },
            { label: "AI Engine", value: "Claude claude-sonnet-5-5" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-900 dark:text-white">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
