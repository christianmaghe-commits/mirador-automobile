import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/roles";
import { Card, Badge } from "@/components/ui/Card";
import { formatAmount, MODE_LABELS, STATUS_LABELS } from "@/lib/format";

export const metadata = { title: "Administration" };

type Session = {
  id: string;
  title: string;
  mode: string;
  status: string;
  start_date: string | null;
  capacity: number | null;
  currency_code: string;
  tuition_amount: number;
  registration_fee: number;
  courses: { title: string } | null;
  training_centers: { name: string; city: string } | null;
};

export default async function AdminPage() {
  await requireRole(["admin", "pedagogic_manager"], "/admin");
  const supabase = await createClient();
  const { data } = await supabase
    .from("training_sessions")
    .select("id, title, mode, status, start_date, capacity, currency_code, tuition_amount, registration_fee, courses(title), training_centers(name, city)")
    .order("start_date");
  const sessions = (data ?? []) as unknown as Session[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Administration</h1>
      <h2 className="text-lg font-semibold">Promotions</h2>
      {sessions.length === 0 && (
        <Card>
          <p className="text-steel-500">Aucune promotion configurée.</p>
        </Card>
      )}
      {sessions.map((s) => (
        <Card key={s.id} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{s.title}</p>
            <Badge tone="brand">{MODE_LABELS[s.mode] ?? s.mode}</Badge>
            <Badge>{STATUS_LABELS[s.status] ?? s.status}</Badge>
          </div>
          <p className="text-sm text-steel-500">{s.courses?.title}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            <div><dt className="text-steel-500">Début</dt><dd>{s.start_date ?? "—"}</dd></div>
            <div><dt className="text-steel-500">Places</dt><dd>{s.capacity ?? "—"}</dd></div>
            <div><dt className="text-steel-500">Tarif</dt><dd>{formatAmount(s.tuition_amount, s.currency_code === "XOF" ? "FCFA" : s.currency_code)}</dd></div>
            <div><dt className="text-steel-500">Centre</dt><dd>{s.training_centers ? `${s.training_centers.name} (${s.training_centers.city})` : "Non attribué"}</dd></div>
          </dl>
        </Card>
      ))}
      <p className="text-sm text-steel-500">Lecture seule pour l&apos;instant : l&apos;édition arrive avec le module d&apos;administration.</p>
    </div>
  );
}
