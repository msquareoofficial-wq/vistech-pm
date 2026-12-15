// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminClient, createClient } from "@/lib/supabase-server";
import { UserRole } from "@prisma/client";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const members = await prisma.user.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json(members);
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, email, password, role, phone, department, hourly_rate_pkr, hourly_rate_usd } = body;

  // Create in Supabase Auth
  const admin = await createAdminClient();
  const { data: newUser, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role },
  });

  if (authError || !newUser.user) {
    return NextResponse.json({ error: authError?.message || "Failed to create auth user" }, { status: 400 });
  }

  // Create in DB
  const member = await prisma.user.create({
    data: {
      name,
      email,
      role: role as UserRole,
      phone: phone || null,
      department: department || null,
      hourly_rate_pkr: parseFloat(hourly_rate_pkr) || 0,
      hourly_rate_usd: parseFloat(hourly_rate_usd) || 0,
      supabase_id: newUser.user.id,
    },
  });

  return NextResponse.json(member, { status: 201 });
}
