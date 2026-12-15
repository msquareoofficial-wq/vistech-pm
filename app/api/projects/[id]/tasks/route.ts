// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, description, assigned_to, due_date, priority, created_by } = await req.json();

  const task = await prisma.task.create({
    data: {
      project_id: id,
      title,
      description: description || null,
      assigned_to: assigned_to || null,
      due_date: due_date ? new Date(due_date) : null,
      priority: priority || "medium",
      created_by,
    },
  });

  return NextResponse.json(task, { status: 201 });
}
