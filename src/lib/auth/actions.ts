"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/phone";

export type AuthState = { error?: string; message?: string };

const loginSchema = z.object({
  email: z.string().trim().email("Adresse email invalide."),
  password: z.string().min(1, "Mot de passe requis."),
});

const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Nom complet requis.").max(120),
  email: z.string().trim().email("Adresse email invalide."),
  country_code: z.string().length(2, "Pays requis."),
  phone: z.string().trim().min(1, "Téléphone requis."),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
});

/** N'autorise que des chemins internes (évite les redirections ouvertes). */
function safeNext(value: FormDataEntryValue | null): string {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/academy";
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email ou mot de passe incorrect." };

  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    country_code: formData.get("country_code"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { full_name, email, country_code, phone, password } = parsed.data;

  const supabase = await createClient();

  // Le pays doit être activé ; son indicatif sert à normaliser le téléphone.
  const { data: country } = await supabase
    .from("countries")
    .select("code, phone_code")
    .eq("code", country_code)
    .eq("is_active", true)
    .maybeSingle();
  if (!country) return { error: "Ce pays n'est pas encore disponible." };

  const fullPhone = normalizePhone(country.phone_code, phone);
  if (!fullPhone) return { error: "Numéro de téléphone invalide." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      data: { full_name, phone: fullPhone, country_code },
    },
  });
  if (error) return { error: "Inscription impossible. Vérifiez vos informations ou connectez-vous." };

  if (data.session) redirect("/academy");
  return { message: "Compte créé. Vérifiez votre email pour confirmer votre inscription." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
