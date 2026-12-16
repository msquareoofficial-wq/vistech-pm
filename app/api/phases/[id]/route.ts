// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const data: Record<string, unknown> = {};

  if (body.status !== undefined) {
    data.status = body.status;
    if (body.status === "in_progress" && !body.start_date) data.start_date = new Date();
    if (body.status === "completed" && !body.end_date) data.actual_end = new Date();
    if (body.status === "not_started") {
      data.start_date = null;
      data.actual_end = null;
    }
  }

  if (body.start_date !== undefined) data.start_date = body.start_date ? new Date(body.start_date) : null;
  if (body.end_date !== undefined) data.end_date = body.end_date ? new Date(body.end_date) : null;
  if (body.notes !== undefined) data.notes = body.notes;

  const phase = await prisma.projectPhase.update({ where: { id }, data });
  return NextResponse.json(phase);
}
