"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { AIEstimate } from "@/types/project";

interface NewProjectFormProps {
  userId: string;
}

export function NewProjectForm({ userId }: NewProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [estimate, setEstimate] = useState<AIEstimate | null>(null);

  const [form, setForm] = useState({
    name: "",
    client_name: "",
    client_email: "",
    description: "",
    proposal_text: "",
    project_type: "web",
    priority: "medium",
    deadline: "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function analyzeWithAI() {
    if (!form.proposal_text.trim()) return;
    setAnalyzing(true);
    setEstimate(null);

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposal: form.proposal_text,
          project_type: form.project_type,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setEstimate(data);
      }
    } catch {}

    setAnalyzing(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, estimate, created_by: userId }),
    });

    if (res.ok) {
      const project = await res.json();
      router.push(`/projects/${project.id}`);
    } else {
      setLoading(false);
    }
  }

  const projectTypes = [
    { label: "Web Application", value: "web" },
    { label: "Mobile App", value: "mobile" },
    { label: "Web + Mobile", value: "web_mobile" },
    { label: "E-Commerce", value: "ecommerce" },
    { label: "API / Backend", value: "api" },
    { label: "Design Only", value: "design" },
    { label: "SMM / Marketing", value: "marketing" },
  ];

  const priorities = [
    { label: "Low", value: "low" },
    { label: "Medium", value: "medium" },
    { label: "High", value: "high" },
    { label: "Critical", value: "critical" },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Project Name"
                placeholder="Website Redesign"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
              />
              <Input
                label="Client Name"
                placeholder="Acme Corp"
                value={form.client_name}
                onChange={(e) => set("client_name", e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Client Email"
                type="email"
                placeholder="client@example.com"
                value={form.client_email}
                onChange={(e) => set("client_email", e.target.value)}
              />
              <Input
                label="Deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => set("deadline", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Project Type"
                options={projectTypes}
                value={form.project_type}
                onChange={(e) => set("project_type", e.target.value)}
              />
              <Select
                label="Priority"
                options={priorities}
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
              />
            </div>

            <Textarea
              label="Short Description"
              placeholder="Brief overview of the project..."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="min-h-[72px]"
            />
          </CardContent>
        </Card>

        {/* AI Analysis */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Proposal / Scope</CardTitle>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={analyzeWithAI}
                loading={analyzing}
                disabled={!form.proposal_text.trim() || analyzing}
              >
                <Sparkles className="h-4 w-4" />
                Analyze with AI
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Paste the full project proposal, scope document, or describe the project requirements in detail. The AI will break it down into estimates..."
              value={form.proposal_text}
              onChange={(e) => set("proposal_text", e.target.value)}
              className="min-h-[160px]"
            />
          </CardContent>
        </Card>

        {/* AI Estimate Result */}
        {analyzing && (
          <Card>
            <CardContent className="flex items-center justify-center py-12 gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
              <span className="text-sm text-slate-500">
                AI is analyzing your project scope...
              </span>
            </CardContent>
          </Card>
        )}

        {estimate && !analyzing && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-500" />
                AI Estimate
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Summary */}
              {estimate.summary && (
                <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {estimate.summary}
                </p>
              )}

              {/* Hours breakdown */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Frontend", value: estimate.frontend_hours },
                  { label: "Backend", value: estimate.backend_hours },
                  { label: "Database", value: estimate.database_hours },
                  { label: "Design", value: estimate.design_hours },
                  { label: "QA", value: estimate.qa_hours },
                  { label: "PM", value: estimate.pm_hours },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                      {value}h
                    </p>
                  </div>
                ))}
              </div>

              {/* Timeline & Cost */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-900/20">
                <div>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">Total Hours</p>
                  <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                    {estimate.total_hours}h
                  </p>
                  <p className="text-xs text-indigo-500">
                    ~{estimate.timeline_weeks} weeks
                  </p>
                </div>
                <div>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">Estimated Cost</p>
                  <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                    {formatCurrency(estimate.cost_pkr, "PKR")}
                  </p>
                  <p className="text-xs text-indigo-500">
                    {formatCurrency(estimate.cost_usd, "USD")}
                  </p>
                </div>
              </div>

              {/* Functionalities */}
              {estimate.functionalities && estimate.functionalities.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                    Key Functionalities
                  </p>
                  <div className="space-y-2">
                    {estimate.functionalities.map((f, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {f.name}
                          </p>
                          <span className="text-xs text-slate-500">{f.hours}h</span>
                        </div>
                        {f.notes && (
                          <p className="mt-1 text-xs text-slate-500">{f.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Project
          </Button>
        </div>
      </form>
    </div>
  );
}
