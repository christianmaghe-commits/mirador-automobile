import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ALL_ROLES = [
  "super_admin",
  "admin",
  "pedagogic_manager",
  "trainer",
  "technician",
  "learner",
  "customer",
] as const;
export type AppRole = (typeof ALL_ROLES)[number];

export type CurrentUser = { id: string; email: string | undefined; roles: AppRole[] };

/** Utilisateur connecté + ses rôles (lus via RLS : chacun ne lit que les siens). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  return {
    id: user.id,
    email: user.email,
    roles: (data ?? []).map((r: { role: string }) => r.role as AppRole),
  };
}

/** Exige une connexion et, si `allowed` est fourni, au moins un des rôles. super_admin passe toujours. */
export async function requireRole(allowed: AppRole[] | undefined, nextPath: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(nextPath)}`);
  if (allowed && !user.roles.includes("super_admin") && !allowed.some((r) => user.roles.includes(r))) {
    redirect("/acces-refuse");
  }
  return user;
}

export function homeFor(roles: AppRole[]): string {
  if (roles.includes("super_admin") || roles.includes("admin") || roles.includes("pedagogic_manager")) return "/admin";
  if (roles.includes("trainer")) return "/formateur";
  return "/academy";
}
