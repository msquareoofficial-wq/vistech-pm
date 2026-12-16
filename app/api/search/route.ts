// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await requireAuth();
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json([]);

  const [projects, tasks, members] = await Promise.all([
    prisma.project.findMany({
      where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { client_name: { contains: q, mode: "insensitive" } }] },
      select: { id: true, name: true, client_name: true, status: true },
      take: 5,
    }),
    prisma.task.findMany({
      where: { title: { contains: q, mode: "insensitive" } },
      select: { id: true, title: true, status: true, project_id: true, project: { select: { name: true } } },
      take: 5,
    }),
    prisma.user.findMany({
      where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }], is_active: true },
      select: { id: true, name: true, role: true },
      take: 3,
    }),
  ]);

  const results = [
    ...projects.map((p) => ({ id: p.id, type: "project", title: p.name, sub: `${p.client_name} · ${p.status}`, href: `/projects/${p.id}` })),
    ...tasks.map((t) => ({ id: t.id, type: "task", title: t.title, sub: `${t.project.name} · ${t.status}`, href: `/projects/${t.project_id}` })),
    ...members.map((m) => ({ id: m.id, type: "member", title: m.name, sub: m.role.replace(/_/g, " "), href: `/team` })),
  ];

  return NextResponse.json(results);
}
