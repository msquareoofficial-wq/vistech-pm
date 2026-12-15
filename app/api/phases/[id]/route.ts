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

  const { status } = await req.json();

  const data: Record<string, unknown> = { status };
  if (status === "in_progress") data.start_date = new Date();
  if (status === "completed") data.actual_end = new Date();
  if (status === "not_started") {
    data.start_date = null;
    data.actual_end = null;
  }

  const phase = await prisma.projectPhase.update({ where: { id }, data });
  return NextResponse.json(phase);
}
