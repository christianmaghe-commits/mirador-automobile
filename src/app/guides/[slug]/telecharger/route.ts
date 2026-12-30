import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Téléchargement réservé aux utilisateurs connectés : lien temporaire de 60 secondes. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { origin } = new URL(request.url);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(`${origin}/connexion?next=${encodeURIComponent(`/guides/${slug}`)}`);
  }

  const { data: guide } = await supabase
    .from("guides")
    .select("file_path")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!guide) return NextResponse.redirect(`${origin}/guides`);

  const { data, error } = await supabase.storage.from("guides").createSignedUrl(guide.file_path, 60, { download: true });
  if (error || !data) return NextResponse.redirect(`${origin}/guides/${slug}?erreur=fichier`);

  return NextResponse.redirect(data.signedUrl);
}
