// Powered By Vistech Force — Temp route, delete after use
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-server";

export async function GET() {
  const admin = await createAdminClient();
  const { data, error } = await admin.auth.admin.updateUserById(
    "d61c7e79-0ceb-44bf-acf7-ef01adf87e95",
    { password: "Admin@VF2024!", email_confirm: true }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true, email: data.user?.email });
}
