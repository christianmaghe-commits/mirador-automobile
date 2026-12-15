import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Accès refusé" };

export default function AccesRefusePage() {
  return (
    <div className="mx-auto max-w-md">
      <Card className="space-y-3">
        <h1 className="text-xl font-bold">Accès refusé</h1>
        <p className="text-sm text-steel-500">Votre compte n&apos;a pas les droits nécessaires pour cette page.</p>
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
      </Card>
    </div>
  );
}
