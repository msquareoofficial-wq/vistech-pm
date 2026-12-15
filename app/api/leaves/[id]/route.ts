// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isAdmin } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAuth();
  const body = await req.json();

  const leave = await prisma.leaveCalendar.findUnique({ where: { id } });
  if (!leave) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Only admin can approve/reject; owner can cancel pending
  const admin = isAdmin(user.role);
  if (!admin && leave.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.leaveCalendar.update({
    where: { id },
    data: body,
    include: { user: { select: { id: true, name: true } } },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAuth();

  const leave = await prisma.leaveCalendar.findUnique({ where: { id } });
  if (!leave) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (leave.user_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.leaveCalendar.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
