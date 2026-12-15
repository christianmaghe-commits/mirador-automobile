"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";
import { Field, SelectField } from "@/components/ui/Field";

const initial: AuthState = {};

function Feedback({ state }: { state: AuthState }) {
  if (state.error) return <p role="alert" className="text-sm text-danger-500">{state.error}</p>;
  if (state.message) return <p role="status" className="text-sm text-success-500">{state.message}</p>;
  return null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field id="email" label="Email" type="email" autoComplete="email" required />
      <Field id="password" label="Mot de passe" type="password" autoComplete="current-password" required />
      <Feedback state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}

export type CountryOption = { code: string; name: string; phone_code: string };

export function SignupForm({ countries }: { countries: CountryOption[] }) {
  const [state, action, pending] = useActionState(signUp, initial);
  return (
    <form action={action} className="space-y-4">
      <Field id="full_name" label="Nom complet" autoComplete="name" required />
      <Field id="email" label="Email" type="email" autoComplete="email" required />
      <SelectField id="country_code" label="Pays" defaultValue={countries[0]?.code} required>
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} ({c.phone_code})
          </option>
        ))}
      </SelectField>
      <Field id="phone" label="Téléphone" type="tel" autoComplete="tel-national" placeholder="70 12 34 56" required />
      <Field id="password" label="Mot de passe (8 caractères minimum)" type="password" autoComplete="new-password" minLength={8} required />
      <Feedback state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Création…" : "Créer mon compte"}
      </Button>
    </form>
  );
}
