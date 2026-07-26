import Link from "next/link";
import { requirePractitioner } from "@/lib/auth/current-user";
import { isAdminEmail } from "@/lib/auth/admin";
import { logoutAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/clients", label: "Mes clients" },
  { href: "/library", label: "Documents & ressources" },
  { href: "/settings/profile", label: "Mon profil public" },
  { href: "/settings/billing", label: "Abonnement" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const practitioner = await requirePractitioner();
  const nav = isAdminEmail(practitioner.email)
    ? [...NAV, { href: "/admin/verifications", label: "Admin — validations" }]
    : NAV;

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card p-4 md:flex">
        <span className="mb-6 px-2 text-xl font-bold text-primary">Nutrimee</span>
        <nav className="flex flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-border pt-4">
          <p className="px-2 text-sm font-medium">
            {practitioner.firstName} {practitioner.lastName}
          </p>
          {practitioner.profession ? (
            <p className="px-2 text-xs text-muted-foreground">{practitioner.profession}</p>
          ) : null}
          <form action={logoutAction} className="mt-2">
            <Button variant="ghost" size="sm" className="w-full justify-start" type="submit">
              Se déconnecter
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}
