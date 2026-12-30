import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/roles";
import { Card, Badge } from "@/components/ui/Card";

type Guide = { slug: string; title: string; summary: string | null };

const buttonBase =
  "inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors";

export default async function GuidePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { slug } = await params;
  const { erreur } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase
    .from("guides")
    .select("slug, title, summary")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!data) notFound();
  const guide = data as Guide;

  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/guides" className="text-sm text-steel-500">
        ← Tous les guides
      </Link>
      <Card className="space-y-4">
        <Badge tone="success">Gratuit pour les inscrits</Badge>
        <h1 className="text-2xl font-bold">{guide.title}</h1>
        {guide.summary && <p className="text-steel-500">{guide.summary}</p>}

        {erreur && (
          <p role="alert" className="text-sm text-danger-500">
            Le fichier n&apos;est pas disponible pour le moment. Réessayez plus tard.
          </p>
        )}

        {user ? (
          // Lien simple (pas de préchargement) : le serveur génère un lien temporaire.
          <a href={`/guides/${guide.slug}/telecharger`} className={`${buttonBase} bg-brand-500 text-white hover:bg-brand-600`}>
            Télécharger le guide (PDF)
          </a>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-steel-500">Créez un compte gratuit pour télécharger ce guide.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/inscription" className={`${buttonBase} bg-brand-500 text-white hover:bg-brand-600`}>
                Créer un compte gratuit
              </Link>
              <Link
                href={`/connexion?next=${encodeURIComponent(`/guides/${guide.slug}`)}`}
                className={`${buttonBase} bg-graphite-900 text-white hover:bg-graphite-700`}
              >
                J&apos;ai déjà un compte
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
