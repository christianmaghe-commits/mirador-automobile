import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, homeFor } from "@/lib/auth/roles";
import { Card } from "@/components/ui/Card";
import { SignupForm } from "../AuthForms";

export const metadata = { title: "Créer un compte" };

export default async function InscriptionPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.roles));

  const supabase = await createClient();
  const { data } = await supabase
    .from("countries")
    .select("code, name, phone_code")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="mb-4 text-xl font-bold">Créer un compte</h1>
        <SignupForm countries={data ?? []} />
        <p className="mt-4 text-sm text-steel-500">
          Déjà inscrit ?{" "}
          <Link href="/connexion" className="font-medium text-brand-600">
            Se connecter
          </Link>
        </p>
      </Card>
    </div>
  );
}
