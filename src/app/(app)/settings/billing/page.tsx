import type { SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePractitioner } from "@/lib/auth/current-user";
import { stripeConfigured, FREE_TRIAL_CLIENT_LIMIT } from "@/lib/billing";
import { createCheckoutSessionAction, openBillingPortalAction } from "@/app/(app)/settings/billing-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<SubscriptionStatus, string> = {
  TRIALING: "Essai gratuit",
  ACTIVE: "Abonnement actif",
  PAST_DUE: "Paiement en retard",
  READ_ONLY: "Lecture seule",
  CANCELED: "Résilié",
};

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const practitioner = await requirePractitioner();
  const { success, error } = await searchParams;
  const clientCount = await prisma.client.count({ where: { practitionerId: practitioner.id } });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Abonnement</h1>
        <p className="text-muted-foreground">Gérez votre abonnement et vos factures.</p>
      </div>

      {success ? (
        <p className="rounded-md bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          Merci, votre abonnement est actif.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Le paiement n&apos;est pas configuré. Réessayez plus tard.
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Statut : {STATUS_LABEL[practitioner.subscriptionStatus]}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {practitioner.subscriptionStatus === "TRIALING" ? (
            <p className="text-sm text-muted-foreground">
              Essai gratuit : {clientCount}/{FREE_TRIAL_CLIENT_LIMIT} clients utilisés. La tarification
              se fait ensuite au volume de clients.
            </p>
          ) : null}

          {!stripeConfigured() ? (
            <p className="text-sm text-muted-foreground">
              Stripe n&apos;est pas encore configuré (clés absentes en environnement de dev).
            </p>
          ) : practitioner.subscriptionStatus === "ACTIVE" || practitioner.stripeCustomerId ? (
            <form action={openBillingPortalAction}>
              <Button type="submit" variant="outline">Gérer mon abonnement & mes factures</Button>
            </form>
          ) : (
            <form action={createCheckoutSessionAction}>
              <Button type="submit">S&apos;abonner</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
