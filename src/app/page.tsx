import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

// Page d'accueil publique = annuaire (recherche par localisation).
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;

  // Uniquement les praticiens validés ET ayant choisi d'apparaître.
  const where: Prisma.PractitionerWhereInput = {
    listedInDirectory: true,
    verificationStatus: { in: ["AUTO_APPROVED", "APPROVED"] },
  };
  if (q.trim()) {
    where.OR = [
      { city: { contains: q, mode: "insensitive" } },
      { postalCode: { contains: q, mode: "insensitive" } },
    ];
  }

  const practitioners = await prisma.practitioner.findMany({
    where,
    orderBy: { city: "asc" },
    select: { id: true, firstName: true, lastName: true, profession: true, city: true, specialties: true },
  });

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <span className="text-xl font-bold text-primary">Nutrimee</span>
        <Link href="/login">
          <Button variant="outline" size="sm">Espace praticien</Button>
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-bold">Trouvez un praticien près de chez vous</h1>
        <p className="mt-2 text-muted-foreground">
          Des professionnels du bien-être et de la nutrition pour vous accompagner.
        </p>

        <form method="get" className="mt-6 flex gap-2">
          <Input name="q" defaultValue={q} placeholder="Ville ou code postal…" className="max-w-sm" />
          <Button type="submit">Rechercher</Button>
        </form>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {practitioners.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun praticien trouvé.</p>
          ) : (
            practitioners.map((p) => (
              <Card key={p.id}>
                <CardContent className="space-y-2 pt-6">
                  <Link href={`/praticien/${p.id}`} className="font-semibold hover:text-primary hover:underline">
                    {p.firstName} {p.lastName}
                  </Link>
                  {p.profession ? <p className="text-sm text-muted-foreground">{p.profession}</p> : null}
                  {p.city ? <p className="text-sm text-muted-foreground">📍 {p.city}</p> : null}
                  {p.specialties.length ? (
                    <p className="text-xs text-muted-foreground">{p.specialties.join(" · ")}</p>
                  ) : null}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
