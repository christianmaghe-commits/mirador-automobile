import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, Badge } from "@/components/ui/Card";

export const metadata = { title: "Guides gratuits" };

type Guide = { id: string; slug: string; title: string; summary: string | null };

export default async function GuidesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("guides")
    .select("id, slug, title, summary")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  const guides = (data ?? []) as Guide[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Guides gratuits</h1>
      {guides.length === 0 ? (
        <Card>
          <p className="text-steel-500">Les guides seront disponibles prochainement.</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map((g) => (
            <Card key={g.id}>
              <Badge tone="success">Gratuit</Badge>
              <h2 className="mt-3 font-bold">{g.title}</h2>
              {g.summary && <p className="mt-1 text-sm text-steel-500">{g.summary}</p>}
              <p className="mt-3 text-sm font-medium text-brand-600">
                <Link href={`/guides/${g.slug}`}>Voir le guide →</Link>
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
