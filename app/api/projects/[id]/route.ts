// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      phases: { orderBy: { order_index: "asc" } },
      members: { include: { user: true } },
      estimates: { orderBy: { created_at: "desc" }, take: 1 },
      documents: { orderBy: { created_at: "desc" } },
      tasks: { include: { assignee: true } },
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const updateData: Record<string, unknown> = {};
  if (body.status !== undefined) updateData.status = body.status;
  if (body.name !== undefined) updateData.name = body.name;
  if (body.priority !== undefined) updateData.priority = body.priority;
  if (body.deadline !== undefined) updateData.deadline = body.deadline ? new Date(body.deadline) : null;
  if (body.start_date !== undefined) updateData.start_date = body.start_date ? new Date(body.start_date) : null;
  if (body.notes !== undefined) updateData.notes = body.notes;

  // Auto-mark overdue
  if (body.status === "active" || body.deadline !== undefined) {
    const proj = await prisma.project.findUnique({ where: { id }, select: { deadline: true, status: true } });
    if (proj?.deadline && new Date() > proj.deadline && proj.status === "active") {
      updateData.is_overdue = true;
      updateData.status = "overdue";
    }
  }

  const project = await prisma.project.update({ where: { id }, data: updateData });
  return NextResponse.json(project);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
