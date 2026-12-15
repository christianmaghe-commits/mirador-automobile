import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth/roles";
import { Card } from "@/components/ui/Card";
import { LoginForm } from "../AuthForms";

export const metadata = { title: "Connexion" };

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.roles));

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="mb-4 text-xl font-bold">Connexion</h1>
        {error && <p className="mb-3 text-sm text-danger-500">Le lien de confirmation est invalide ou expiré.</p>}
        <LoginForm next={next ?? ""} />
        <p className="mt-4 text-sm text-steel-500">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-medium text-brand-600">
            Créer un compte
          </Link>
        </p>
      </Card>
    </div>
  );
}
