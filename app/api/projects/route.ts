// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import { ProjectStatus, ProjectPriority, PhaseName } from "@prisma/client";

const PHASES: { name: PhaseName; order: number }[] = [
  { name: "discovery", order: 1 },
  { name: "scope_lock", order: 2 },
  { name: "wireframing", order: 3 },
  { name: "figma_design", order: 4 },
  { name: "alpha", order: 5 },
  { name: "beta", order: 6 },
  { name: "uat", order: 7 },
  { name: "delivered", order: 8 },
];

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    orderBy: { created_at: "desc" },
    include: {
      members: { include: { user: true } },
      _count: { select: { tasks: true } },
    },
  });

  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const project = await prisma.project.create({
    data: {
      name: body.name,
      client_name: body.client_name,
      client_email: body.client_email || null,
      description: body.description || null,
      proposal_text: body.proposal_text || null,
      status: ProjectStatus.pending,
      priority: (body.priority as ProjectPriority) || ProjectPriority.medium,
      project_type: body.project_type || null,
      deadline: body.deadline ? new Date(body.deadline) : null,
      budget_pkr: body.estimate?.cost_pkr || 0,
      budget_usd: body.estimate?.cost_usd || 0,
      estimated_hours: body.estimate?.total_hours || 0,
      tech_stack: body.estimate?.tech_stack || [],
      created_by: body.created_by,
    },
  });

  // Create all 8 phases
  await prisma.projectPhase.createMany({
    data: PHASES.map((p) => ({
      project_id: project.id,
      phase_name: p.name,
      order_index: p.order,
    })),
  });

  // Store AI estimate if provided
  if (body.estimate) {
    await prisma.estimate.create({
      data: {
        project_id: project.id,
        ai_breakdown: body.estimate,
        frontend_hours: body.estimate.frontend_hours || 0,
        backend_hours: body.estimate.backend_hours || 0,
        database_hours: body.estimate.database_hours || 0,
        design_hours: body.estimate.design_hours || 0,
        qa_hours: body.estimate.qa_hours || 0,
        pm_hours: body.estimate.pm_hours || 0,
        total_hours: body.estimate.total_hours || 0,
        timeline_weeks: body.estimate.timeline_weeks || 0,
        cost_pkr: body.estimate.cost_pkr || 0,
        cost_usd: body.estimate.cost_usd || 0,
      },
    });
  }

  return NextResponse.json(project, { status: 201 });
}
