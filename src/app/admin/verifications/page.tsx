import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";
import { approveVerificationAction, rejectVerificationAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  await requireAdmin();

  // Comptes nécessitant une revue manuelle (fallback des contrôles automatiques).
  const pending = await prisma.practitioner.findMany({
    where: { verificationStatus: { in: ["MANUAL_REVIEW", "AUTO_APPROVED"] } },
    orderBy: { createdAt: "asc" },
    include: { verificationDocuments: true },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin — validations de comptes</h1>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary">
          ← Retour
        </Link>
      </div>

      {pending.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun compte en attente de revue.</p>
      ) : (
        <div className="space-y-3">
          {pending.map((p) => (
            <Card key={p.id}>
              <CardContent className="space-y-3 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">
                      {p.firstName} {p.lastName}{" "}
                      <span className="text-sm text-muted-foreground">· {p.email}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.profession ?? "—"} · SIRET {p.siret ?? "non fourni"} · inscrit le {formatDate(p.createdAt)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Justificatifs :{" "}
                      {p.verificationDocuments.map((d) => `${d.kind} (${d.autoCheckPassed ? "auto ✓" : "à vérifier"})`).join(", ") || "aucun"}
                    </p>
                    <p className="mt-1 text-xs">
                      Statut actuel : <span className="font-medium">{p.verificationStatus}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={approveVerificationAction}>
                      <input type="hidden" name="practitionerId" value={p.id} />
                      <Button type="submit" size="sm">Approuver</Button>
                    </form>
                    <form action={rejectVerificationAction}>
                      <input type="hidden" name="practitionerId" value={p.id} />
                      <Button type="submit" size="sm" variant="destructive">Rejeter</Button>
                    </form>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
