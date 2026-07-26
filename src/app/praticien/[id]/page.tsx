import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

// Profil public d'un praticien (accessible seulement s'il est listé + validé).
export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.practitioner.findFirst({
    where: { id, listedInDirectory: true, verificationStatus: { in: ["AUTO_APPROVED", "APPROVED"] } },
    select: {
      firstName: true,
      lastName: true,
      profession: true,
      bio: true,
      city: true,
      postalCode: true,
      country: true,
      phone: true,
      specialties: true,
    },
  });
  if (!p) notFound();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <Link href="/" className="text-xl font-bold text-primary">Nutrimee</Link>
        <Link href="/login">
          <Button variant="outline" size="sm">Espace praticien</Button>
        </Link>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-12">
        <Link href="/" className="text-sm text-muted-foreground hover:text-primary">← Annuaire</Link>
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">
              {p.firstName} {p.lastName}
            </CardTitle>
            {p.profession ? <p className="text-muted-foreground">{p.profession}</p> : null}
          </CardHeader>
          <CardContent className="space-y-3">
            {p.specialties.length ? (
              <div className="flex flex-wrap gap-2">
                {p.specialties.map((s) => (
                  <span key={s} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground">
                    {s}
                  </span>
                ))}
              </div>
            ) : null}
            {p.bio ? <p className="whitespace-pre-wrap text-sm">{p.bio}</p> : null}
            <div className="text-sm text-muted-foreground">
              {[p.city, p.postalCode, p.country].filter(Boolean).join(" · ") || null}
              {p.phone ? <p>📞 {p.phone}</p> : null}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
