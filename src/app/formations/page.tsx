import { createClient } from "@/lib/supabase/server";
import { Card, Badge } from "@/components/ui/Card";
import { formatAmount, LEVEL_LABELS, MODE_LABELS } from "@/lib/format";

export const metadata = { title: "Formations" };

type Price = { tuition_amount: number; registration_fee: number; currency_code: string; country_code: string };
type Course = {
  id: string;
  title: string;
  summary: string | null;
  level: string;
  mode: string;
  duration_months: number | null;
  course_prices: Price[];
};

export default async function FormationsPage() {
  const supabase = await createClient();
  const [{ data: courses }, { data: currencies }] = await Promise.all([
    supabase
      .from("courses")
      .select("id, title, summary, level, mode, duration_months, course_prices(tuition_amount, registration_fee, currency_code, country_code)")
      .eq("is_published", true)
      .order("title"),
    supabase.from("currencies").select("code, symbol"),
  ]);
  const symbols = new Map<string, string>((currencies ?? []).map((c: { code: string; symbol: string }): [string, string] => [c.code, c.symbol]));
  const list = (courses ?? []) as Course[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Formations</h1>
      {list.length === 0 ? (
        <Card>
          <p className="text-steel-500">Le catalogue sera publié prochainement.</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => (
            <Card key={c.id}>
              <div className="flex flex-wrap gap-2">
                <Badge tone="brand">{MODE_LABELS[c.mode] ?? c.mode}</Badge>
                <Badge>{LEVEL_LABELS[c.level] ?? c.level}</Badge>
                {c.duration_months && <Badge>{c.duration_months} mois</Badge>}
              </div>
              <h2 className="mt-3 font-bold">{c.title}</h2>
              {c.summary && <p className="mt-1 text-sm text-steel-500">{c.summary}</p>}
              {c.course_prices.map((p) => (
                <p key={p.country_code} className="mt-3 text-sm">
                  <span className="font-semibold">{formatAmount(p.tuition_amount, symbols.get(p.currency_code) ?? p.currency_code)}</span>
                  {" "}+ inscription {formatAmount(p.registration_fee, symbols.get(p.currency_code) ?? p.currency_code)}
                </p>
              ))}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
