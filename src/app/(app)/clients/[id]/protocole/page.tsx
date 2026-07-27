import { notFound } from "next/navigation";
import type { ProtocolLine } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { endProtocolLineAction, deleteProtocolLineAction } from "@/app/(app)/clients/[id]/tracking-actions";
import { ProtocolAddForm } from "@/components/clients/protocol-add-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

function ProtocolRow({ line, ongoing }: { line: ProtocolLine; ongoing: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-0">
      <div>
        <p className="font-medium">
          {line.supplement}
          {line.brand ? <span className="text-muted-foreground"> · {line.brand}</span> : null}
        </p>
        <p className="text-sm text-muted-foreground">
          {line.dosage ? `${line.dosage} · ` : ""}
          {formatDate(line.startDate)} → {line.endDate ? formatDate(line.endDate) : "en cours"}
        </p>
        {line.goal ? <p className="mt-0.5 text-sm italic text-muted-foreground">Objectif : {line.goal}</p> : null}
        {line.notes ? <p className="mt-0.5 whitespace-pre-wrap text-sm text-muted-foreground">📝 {line.notes}</p> : null}
      </div>
      <div className="flex shrink-0 gap-3 text-xs">
        {ongoing ? (
          <form action={endProtocolLineAction}>
            <input type="hidden" name="lineId" value={line.id} />
            <input type="hidden" name="clientId" value={line.clientId} />
            <button type="submit" className="text-muted-foreground hover:text-foreground">
              Terminer
            </button>
          </form>
        ) : null}
        <form action={deleteProtocolLineAction}>
          <input type="hidden" name="lineId" value={line.id} />
          <input type="hidden" name="clientId" value={line.clientId} />
          <button type="submit" className="text-muted-foreground hover:text-destructive">
            Supprimer
          </button>
        </form>
      </div>
    </div>
  );
}

export default async function ProtocolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  // ⚠️ Filtre tenant : les lignes ne sont chargées que si le client appartient au praticien.
  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    select: { id: true, protocolLines: { orderBy: [{ startDate: "desc" }, { createdAt: "desc" }] } },
  });
  if (!client) notFound();

  const ongoing = client.protocolLines.filter((l) => !l.endDate);
  const history = client.protocolLines.filter((l) => l.endDate);

  return (
    <div className="space-y-6">
      <ProtocolAddForm clientId={client.id} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Protocole en cours</CardTitle>
        </CardHeader>
        <CardContent>
          {ongoing.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">Aucun complément en cours.</p>
          ) : (
            ongoing.map((l) => <ProtocolRow key={l.id} line={l} ongoing />)
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Historique</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">Aucun protocole terminé.</p>
          ) : (
            history.map((l) => <ProtocolRow key={l.id} line={l} ongoing={false} />)
          )}
        </CardContent>
      </Card>
    </div>
  );
}
