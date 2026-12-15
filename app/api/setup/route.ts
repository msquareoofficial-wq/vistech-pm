// Powered By Vistech Force — One-time setup route
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-setup-secret");
  if (secret !== process.env.APP_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Check if admin already exists
  const existing = await prisma.user.findFirst({ where: { role: "admin" } });
  if (existing) {
    return NextResponse.json({ error: "Admin already exists" }, { status: 409 });
  }

  const { name, email, password } = await req.json();

  const admin = await createAdminClient();
  const { data: newUser, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role: "admin" },
  });

  if (error || !newUser.user) {
    return NextResponse.json({ error: error?.message }, { status: 400 });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role: "admin",
      supabase_id: newUser.user.id,
    },
  });

  return NextResponse.json({ success: true, user });
}
