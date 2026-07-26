import type { VerificationStatus } from "@prisma/client";
import { requirePractitioner } from "@/lib/auth/current-user";
import { VerificationForm } from "@/components/settings/verification-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const STATUS: Record<VerificationStatus, { label: string; className: string }> = {
  PENDING: { label: "En attente de justificatifs", className: "bg-muted text-muted-foreground" },
  MANUAL_REVIEW: { label: "En revue manuelle", className: "bg-amber-100 text-amber-700" },
  AUTO_APPROVED: { label: "Validé (contrôle automatique)", className: "bg-primary/10 text-primary" },
  APPROVED: { label: "Validé", className: "bg-primary/10 text-primary" },
  REJECTED: { label: "Refusé — contactez le support", className: "bg-destructive/10 text-destructive" },
};

export default async function VerificationPage() {
  const p = await requirePractitioner();
  const status = STATUS[p.verificationStatus];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Validation du compte</h1>
        <p className="text-muted-foreground">
          Nécessaire pour apparaître dans l&apos;annuaire public. Contrôles automatiques puis
          revue manuelle si besoin.
        </p>
      </div>

      <div className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${status.className}`}>
        Statut : {status.label}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Envoyer mes justificatifs</CardTitle>
        </CardHeader>
        <CardContent>
          <VerificationForm defaultSiret={p.siret ?? ""} />
        </CardContent>
      </Card>
    </div>
  );
}
