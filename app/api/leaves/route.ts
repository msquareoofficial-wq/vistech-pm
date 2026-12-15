// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await requireAuth();
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");

  const where = userId ? { user_id: userId } : {};

  const leaves = await prisma.leaveCalendar.findMany({
    where,
    include: { user: { select: { id: true, name: true, role: true, avatar_url: true } } },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json(leaves);
}

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  const { start_date, end_date, leave_type, reason } = await req.json();

  if (!start_date || !end_date || !leave_type) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const leave = await prisma.leaveCalendar.create({
    data: {
      user_id: user.id,
      start_date: new Date(start_date),
      end_date: new Date(end_date),
      leave_type,
      reason,
      status: "pending",
    },
    include: { user: { select: { id: true, name: true, role: true } } },
  });

  return NextResponse.json(leave, { status: 201 });
}
