// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, department, avatar_url } = await req.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const member = await prisma.user.update({
    where: { supabase_id: user.id },
    data: { name, department: department ?? null, avatar_url: avatar_url ?? null, is_active: true },
  });

  return NextResponse.json({ success: true, member });
}
