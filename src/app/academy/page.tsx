import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/roles";
import { Card, Badge } from "@/components/ui/Card";

export const metadata = { title: "Mon espace apprenant" };

type Enrollment = { id: string; status: string; training_sessions: { title: string; start_date: string | null } | null };

export default async function AcademyPage() {
  const user = await requireRole(undefined, "/academy");
  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("id, status, training_sessions(title, start_date)")
    .eq("learner_id", user.id);
  const enrollments = (data ?? []) as unknown as Enrollment[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Mon espace apprenant</h1>
      <p className="text-sm text-steel-500">Connecté : {user.email}</p>
      {enrollments.length === 0 ? (
        <Card>
          <p className="text-steel-500">Vous n&apos;êtes inscrit à aucune formation pour le moment.</p>
        </Card>
      ) : (
        enrollments.map((e) => (
          <Card key={e.id}>
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold">{e.training_sessions?.title}</p>
              <Badge>{e.status}</Badge>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
