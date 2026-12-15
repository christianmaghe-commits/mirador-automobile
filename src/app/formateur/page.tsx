import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/roles";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Espace formateur" };

export default async function FormateurPage() {
  const user = await requireRole(["trainer", "admin", "pedagogic_manager"], "/formateur");
  const supabase = await createClient();
  const { data } = await supabase
    .from("training_sessions")
    .select("id, title, start_date")
    .eq("lead_trainer_id", user.id);
  const sessions = (data ?? []) as { id: string; title: string; start_date: string | null }[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Espace formateur</h1>
      {sessions.length === 0 ? (
        <Card><p className="text-steel-500">Aucune promotion ne vous est assignée.</p></Card>
      ) : (
        sessions.map((s) => (
          <Card key={s.id}><p className="font-semibold">{s.title}</p></Card>
        ))
      )}
    </div>
  );
}
