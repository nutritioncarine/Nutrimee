"use client";

import { recordConsentAction, deleteClientAction } from "@/app/(app)/clients/[id]/gdpr-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function GdprZone({
  clientId,
  consentGiven,
}: {
  clientId: string;
  consentGiven: boolean;
}) {
  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-base">RGPD & confidentialité</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span>
            Consentement du client à la collecte des données de santé :{" "}
            {consentGiven ? (
              <span className="font-medium text-primary">recueilli ✓</span>
            ) : (
              <span className="font-medium text-amber-600">non recueilli</span>
            )}
          </span>
          {!consentGiven ? (
            <form action={recordConsentAction}>
              <input type="hidden" name="clientId" value={clientId} />
              <Button type="submit" size="sm" variant="outline">Enregistrer le consentement</Button>
            </form>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <span className="text-muted-foreground">Exporter toutes les données de la fiche (portabilité).</span>
          <a href={`/clients/${clientId}/export`} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline" type="button">Exporter (JSON)</Button>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <span className="text-muted-foreground">
            Supprimer définitivement la fiche et tous les documents (droit à l&apos;oubli). Irréversible.
          </span>
          <form
            action={deleteClientAction}
            onSubmit={(e) => {
              if (!window.confirm("Supprimer définitivement cette fiche client et toutes ses données ?")) {
                e.preventDefault();
              }
            }}
          >
            <input type="hidden" name="clientId" value={clientId} />
            <Button size="sm" variant="destructive" type="submit">Supprimer définitivement</Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
