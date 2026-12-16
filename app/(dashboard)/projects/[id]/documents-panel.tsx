"use client";
// Powered By Vistech Force
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Sparkles, Download, Eye, Loader2 } from "lucide-react";
import type { Document, DocType } from "@prisma/client";

const DOC_TYPES: { type: DocType; label: string; desc: string }[] = [
  { type: "project_charter", label: "Project Charter", desc: "Project goals, scope & stakeholders" },
  { type: "brd", label: "BRD", desc: "Business Requirements Document" },
  { type: "srs", label: "SRS", desc: "Software Requirements Specification" },
  { type: "frd", label: "FRD", desc: "Functional Requirements Document" },
  { type: "tsd", label: "TSD", desc: "Technical Specification Document" },
  { type: "sdd", label: "SDD", desc: "System Design Document" },
  { type: "ddd", label: "DDD", desc: "Database Design Document" },
  { type: "api_docs", label: "API Docs", desc: "API endpoints documentation" },
  { type: "wireframe_spec", label: "Wireframe Spec", desc: "UI wireframe specifications" },
  { type: "ui_ux_brief", label: "UI/UX Brief", desc: "Design guidelines & brief" },
  { type: "test_plan", label: "Test Plan", desc: "Overall testing strategy" },
  { type: "test_cases", label: "Test Cases", desc: "Detailed test case scenarios" },
  { type: "uat_plan", label: "UAT Plan", desc: "User acceptance testing plan" },
  { type: "deployment_plan", label: "Deployment Plan", desc: "Deployment & release strategy" },
  { type: "closure_report", label: "Closure Report", desc: "Project closure & lessons learned" },
];

export function DocumentsPanel({
  documents,
  projectId,
  projectName,
}: {
  documents: Document[];
  projectId: string;
  projectName: string;
}) {
  const router = useRouter();
  const [generating, setGenerating] = useState<DocType | null>(null);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [preview, setPreview] = useState<Document | null>(null);

  const docMap = new Map(documents.map((d) => [d.doc_type, d]));

  async function generateDoc(docType: DocType) {
    setGenerating(docType);
    try {
      await fetch(`/api/ai/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId, doc_type: docType }),
      });
      router.refresh();
    } finally {
      setGenerating(null);
    }
  }

  async function generateAll() {
    setGeneratingAll(true);
    const pending = DOC_TYPES.filter(({ type }) => !docMap.has(type));
    for (const { type } of pending) {
      setGenerating(type);
      await fetch(`/api/ai/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId, doc_type: type }),
      });
    }
    setGenerating(null);
    setGeneratingAll(false);
    router.refresh();
  }

  function downloadDoc(doc: Document) {
    const blob = new Blob([doc.content || ""], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const generatedCount = documents.length;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Documents
              <span className="ml-2 text-sm font-normal text-slate-400">
                {generatedCount}/15 generated
              </span>
            </CardTitle>
            {generatedCount < 15 && (
              <Button
                size="sm"
                onClick={generateAll}
                disabled={generatingAll || generating !== null}
                className="gap-1.5"
              >
                {generatingAll ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {generatingAll ? "Generating..." : "Generate All"}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {/* Progress */}
          <div className="mb-4 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-1.5 rounded-full bg-indigo-500 transition-all"
              style={{ width: `${(generatedCount / 15) * 100}%` }}
            />
          </div>

          <div className="space-y-2">
            {DOC_TYPES.map(({ type, label, desc }) => {
              const existing = docMap.get(type);
              const isGenerating = generating === type;

              return (
                <div
                  key={type}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <FileText
                      className={`h-4 w-4 shrink-0 ${
                        existing
                          ? "text-indigo-500"
                          : "text-slate-300 dark:text-slate-600"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {label}
                      </p>
                      <p className="text-xs text-slate-400">{desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {existing ? (
                      <>
                        <Badge variant="success" className="text-[10px]">Done</Badge>
                        <button
                          onClick={() => setPreview(existing)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                          title="Preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => downloadDoc(existing)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                          title="Download"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => generateDoc(type)}
                        disabled={isGenerating || generating !== null}
                        className="h-7 gap-1 text-xs"
                      >
                        {isGenerating ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        {isGenerating ? "Generating..." : "Generate"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Document Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {preview.title}
              </h3>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => downloadDoc(preview)}>
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>
                  Close
                </Button>
              </div>
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-sans leading-relaxed">
                {preview.content}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
