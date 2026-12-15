// Powered By Vistech Force — Temp diagnostic route, delete after use
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-server";

export async function GET() {
  const admin = await createAdminClient();

  // Test signInWithPassword from server
  const { data, error: signInErr } = await admin.auth.signInWithPassword({
    email: "admin@vistechforce.com",
    password: "Admin@VF2024!",
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "MISSING";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "MISSING";

  return NextResponse.json({
    server_signin: signInErr ? signInErr.message : "OK",
    user_email: data?.user?.email ?? null,
    url_prefix: url.substring(0, 30),
    key_prefix: key.substring(0, 20),
    key_charcode_0: key.charCodeAt(0),
  });
}
