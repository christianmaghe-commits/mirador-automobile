import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Reçoit le lien de confirmation email de Supabase et ouvre la session. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/academy`);
  }
  return NextResponse.redirect(`${origin}/connexion?error=lien`);
}
