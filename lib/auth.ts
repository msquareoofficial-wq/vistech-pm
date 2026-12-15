// Powered By Vistech Force
import { createClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { cache } from "react";

export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  return user;
});

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(roles: UserRole[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}

export function canManageProjects(role: UserRole) {
  const allowed: UserRole[] = ["admin", "production_head", "it_head", "creative_head"];
  return allowed.includes(role);
}

export function canManageTeam(role: UserRole) {
  const allowed: UserRole[] = ["admin", "production_head"];
  return allowed.includes(role);
}

export function isAdmin(role: UserRole) {
  return role === "admin";
}
