"use client";
// Powered By Vistech Force
import { Suspense, useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Zap, Camera, User, Building2, Loader2, Check } from "lucide-react";

function OnboardContent() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = createClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<"verifying" | "form" | "done">("verifying");
  const [preview, setPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [form, setForm] = useState({ name: "", department: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function verify() {
      const token_hash = params.get("token_hash");
      const type = params.get("type") as any;

      if (token_hash && type) {
        const { error } = await supabase.auth.verifyOtp({ token_hash, type });
        if (error) {
          setError("Invite link expired or invalid. Contact your admin.");
          setStep("form");
          return;
        }
      }
      setStep("form");
    }
    verify();
  }, []);

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    setError("");

    let avatar_url: string | null = null;

    if (avatarFile) {
      const fd = new FormData();
      fd.append("file", avatarFile);
      const res = await fetch("/api/upload/avatar", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        avatar_url = data.url;
      }
    }

    const res = await fetch("/api/onboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name.trim(), department: form.department.trim(), avatar_url }),
    });

    if (res.ok) {
      setStep("done");
      setTimeout(() => router.push("/dashboard"), 1500);
    } else {
      const d = await res.json();
      setError(d.error ?? "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
            <Zap className="h-6 w-6 text-white" strokeWidth={2.5} />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Welcome to Vistech Force</h1>
            <p className="text-sm text-slate-500">Set up your profile to get started</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {step === "verifying" && (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              <p className="text-sm text-slate-500">Verifying your invite...</p>
            </div>
          )}

          {step === "done" && (
            <div className="flex flex-col items-center gap-3 py-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <Check className="h-7 w-7 text-green-600 dark:text-green-400" />
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">Profile saved!</p>
              <p className="text-sm text-slate-500">Redirecting to dashboard...</p>
            </div>
          )}

          {step === "form" && (
            <form onSubmit={submit} className="space-y-5">
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="relative group"
                >
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900/30">
                    {preview ? (
                      <img src={preview} alt="DP" className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-8 w-8 text-indigo-500" />
                    )}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <Camera className="h-5 w-5 text-white" />
                  </div>
                </button>
                <p className="text-xs text-slate-400">Click to upload profile photo (max 2MB)</p>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickFile} />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <User className="h-3.5 w-3.5" /> Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ahmed Khan"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Building2 className="h-3.5 w-3.5" /> Designation / Department
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Developer, UI Designer"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !form.name.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Complete Setup
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-600">
          Powered By Vistech Force
        </p>
      </div>
    </div>
  );
}

export default function OnboardPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    }>
      <OnboardContent />
    </Suspense>
  );
}
