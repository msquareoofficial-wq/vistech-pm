// Powered By Vistech Force
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST() {
  await requireAuth();

  const now = new Date();
  const updated = await prisma.project.updateMany({
    where: {
      deadline: { lt: now },
      status: { notIn: ["delivered", "overdue"] },
    },
    data: { is_overdue: true, status: "overdue" },
  });

  return NextResponse.json({ marked_overdue: updated.count });
}
