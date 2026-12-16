// Powered By Vistech Force
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireAuth();

  const notifs = await prisma.notification.findMany({
    where: { user_id: user.id },
    orderBy: { created_at: "desc" },
    take: 20,
  });

  return NextResponse.json(notifs);
}

export async function PATCH() {
  const user = await requireAuth();

  await prisma.notification.updateMany({
    where: { user_id: user.id, is_read: false },
    data: { is_read: true },
  });

  return NextResponse.json({ success: true });
}
