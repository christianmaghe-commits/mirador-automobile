import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const SPACES = [
  { name: "MIRADOR ACADEMY", text: "Formations en ligne, en présentiel et hybrides, avec suivi et certificats.", href: "/formations" },
  { name: "MIRADOR DIAGNOSTIC", text: "Soumettez un diagnostic automobile et suivez la réponse du technicien.", href: null },
  { name: "MIRADOR GARAGE", text: "Rendez-vous, demandes de réparation et de devis.", href: null },
  { name: "MIRADOR TECH", text: "Bibliothèque de schémas, fiches techniques et codes OBD2.", href: null },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-card bg-graphite-950 px-6 py-12 text-white">
        <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
          La plateforme de formation et de services automobiles
        </h1>
        <p className="mt-3 max-w-xl text-steel-300">
          Mécanique, électricité et diagnostic automobile : apprenez, diagnostiquez et faites réparer, au même endroit.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/formations">Voir les formations</ButtonLink>
          <ButtonLink href="/inscription" variant="secondary">
            Créer un compte
          </ButtonLink>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {SPACES.map((s) => (
          <Card key={s.name}>
            <h2 className="font-bold">{s.name}</h2>
            <p className="mt-1 text-sm text-steel-500">{s.text}</p>
            <p className="mt-3 text-sm font-medium text-brand-600">
              {s.href ? <a href={s.href}>Découvrir →</a> : "Bientôt disponible"}
            </p>
          </Card>
        ))}
      </section>
    </div>
  );
}
