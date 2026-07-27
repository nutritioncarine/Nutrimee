import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { MessageComposer } from "@/components/messages/message-composer";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}

export default async function MessageriePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    select: {
      id: true,
      documents: { select: { id: true, title: true }, orderBy: { requestedAt: "desc" } },
      messages: { orderBy: { sentAt: "desc" }, include: { document: { select: { title: true } } } },
    },
  });
  if (!client) notFound();

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Messagerie</h2>

      <Card>
        <CardContent className="pt-6">
          <MessageComposer clientId={client.id} documents={client.documents} />
        </CardContent>
      </Card>

      {client.messages.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun message envoyé.</p>
      ) : (
        <div className="space-y-3">
          {client.messages.map((m) => (
            <Card key={m.id}>
              <CardContent className="py-4">
                <p className="whitespace-pre-wrap text-sm">{m.body}</p>
                {m.document ? (
                  <p className="mt-2 text-xs text-muted-foreground">📎 {m.document.title}</p>
                ) : null}
                <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(m.sentAt)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
