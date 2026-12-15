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

  const { user_id, role_in_project, allocation_pct } = await req.json();

  const member = await prisma.projectMember.create({
    data: {
      project_id: id,
      user_id,
      role_in_project: role_in_project || null,
      allocation_pct: allocation_pct || 100,
    },
    include: { user: true },
  });

  return NextResponse.json(member, { status: 201 });
}
