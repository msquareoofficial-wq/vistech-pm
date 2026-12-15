"use client";
// Powered By Vistech Force
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import type { User } from "@prisma/client";

interface DashboardLayoutProps {
  user: User;
  title: string;
  children: React.ReactNode;
}

export function DashboardLayout({ user, title, children }: DashboardLayoutProps) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar user={user} onSignOut={handleSignOut} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
