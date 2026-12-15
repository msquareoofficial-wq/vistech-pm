// Powered By Vistech Force
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { FileText, Download, Eye } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const DOC_LABELS: Record<string, string> = {
  project_charter: "Project Charter",
  brd: "Business Requirements",
  srs: "Software Requirements",
  frd: "Functional Requirements",
  tsd: "Technical Specification",
  sdd: "System Design",
  ddd: "Database Design",
  api_docs: "API Documentation",
  wireframe_spec: "Wireframe Spec",
  ui_ux_brief: "UI/UX Brief",
  test_plan: "Test Plan",
  test_cases: "Test Cases",
  uat_plan: "UAT Plan",
  deployment_plan: "Deployment Plan",
  closure_report: "Closure Report",
};

export default async function DocumentsPage() {
  const user = await requireAuth();

  const documents = await prisma.document.findMany({
    include: { project: { select: { id: true, name: true, client_name: true } } },
    orderBy: { updated_at: "desc" },
  });

  const byProject: Record<string, typeof documents> = {};
  for (const doc of documents) {
    const key = doc.project_id;
    if (!byProject[key]) byProject[key] = [];
    byProject[key].push(doc);
  }

  return (
    <DashboardLayout user={user} title="Documents">
      <div className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Documents", value: documents.length },
            { label: "AI Generated", value: documents.filter((d) => d.generated_by_ai).length },
            { label: "Projects", value: Object.keys(byProject).length },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Documents by Project */}
        {Object.keys(byProject).length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-slate-500">No documents yet</p>
            <p className="mt-1 text-sm text-slate-400">Generate documents from a project page</p>
          </div>
        )}

        {Object.entries(byProject).map(([, docs]) => {
          const project = docs[0].project;
          return (
            <div key={project.id} className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{project.name}</h3>
                  <p className="text-xs text-slate-500">{project.client_name}</p>
                </div>
                <Link
                  href={`/projects/${project.id}`}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  View Project
                </Link>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {docs.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-indigo-600" />
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {DOC_LABELS[doc.doc_type] ?? doc.doc_type}
                        </p>
                        <p className="text-xs text-slate-500">
                          v{doc.version} · {doc.generated_by_ai ? "AI Generated" : "Manual"} ·{" "}
                          {new Date(doc.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {doc.content && (
                        <a
                          href={`data:text/plain;charset=utf-8,${encodeURIComponent(doc.content)}`}
                          download={`${doc.doc_type}-${project.name}.md`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      )}
                      <Link
                        href={`/projects/${project.id}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
