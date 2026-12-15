// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const user = await requireAuth();
  const { name, phone, department, hourly_rate_pkr, hourly_rate_usd } = await req.json();

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name, phone, department, hourly_rate_pkr: Number(hourly_rate_pkr), hourly_rate_usd: Number(hourly_rate_usd) },
  });

  return NextResponse.json(updated);
}
