import Link from "next/link";
import { getCurrentUser, homeFor } from "@/lib/auth/roles";
import { signOut } from "@/lib/auth/actions";
import { Button, ButtonLink } from "@/components/ui/Button";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="bg-graphite-950 text-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-base font-extrabold tracking-wide">
          MIRADOR <span className="text-brand-500">AUTOMOBILE</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/formations" className="text-steel-300 hover:text-white">
            Formations
          </Link>
          <Link href="/guides" className="text-steel-300 hover:text-white">
            Guides
          </Link>
          {user ? (
            <>
              <Link href={homeFor(user.roles)} className="text-steel-300 hover:text-white">
                Mon espace
              </Link>
              <form action={signOut}>
                <Button type="submit" variant="ghost" className="!text-white hover:!bg-graphite-800">
                  Déconnexion
                </Button>
              </form>
            </>
          ) : (
            <ButtonLink href="/connexion">Connexion</ButtonLink>
          )}
        </nav>
      </div>
    </header>
  );
}
