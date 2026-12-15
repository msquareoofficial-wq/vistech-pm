// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase-server";
import { requireAuth, canManageTeam } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (!canManageTeam(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { email, role } = await req.json();
  if (!email || !role) return NextResponse.json({ error: "Email and role required" }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "User already exists" }, { status: 409 });

  const admin = await createAdminClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://vistech-pm.vercel.app";

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${appUrl}/onboard`,
    data: { role },
  });

  if (error || !data.user) {
    return NextResponse.json({ error: error?.message ?? "Invite failed" }, { status: 400 });
  }

  // Create placeholder DB record — member fills rest on onboard
  const member = await prisma.user.create({
    data: {
      email,
      name: email.split("@")[0],
      role: role as any,
      supabase_id: data.user.id,
      is_active: false,
    },
  });

  return NextResponse.json({ success: true, member });
}
