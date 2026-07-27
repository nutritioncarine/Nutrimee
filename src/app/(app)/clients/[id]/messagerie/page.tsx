import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { MessageComposer } from "@/components/messages/message-composer";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeHtml } from "@/lib/sanitize-html";

export const dynamic = "force-dynamic";

function formatDateTime(d: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}

export default async function MessageriePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const [client, resources] = await Promise.all([
    prisma.client.findFirst({
      where: { id, practitionerId },
      select: {
        id: true,
        messages: {
          orderBy: { sentAt: "desc" },
          include: {
            document: { select: { id: true, title: true } },
            resource: { select: { id: true, title: true } },
          },
        },
      },
    }),
    prisma.resource.findMany({
      where: { practitionerId },
      select: { id: true, title: true, type: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  if (!client) notFound();

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Messagerie</h2>

      <Card>
        <CardContent className="pt-6">
          <MessageComposer clientId={client.id} resources={resources} />
        </CardContent>
      </Card>

      {client.messages.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun message envoyé.</p>
      ) : (
        <div className="space-y-3">
          {client.messages.map((m) => (
            <Card key={m.id}>
              <CardContent className="py-4">
                <div
                  className="prose-sm max-w-none text-sm [&_*]:my-0"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(m.body) }}
                />
                {m.document ? (
                  <p className="mt-2 text-xs">
                    📎{" "}
                    <Link href={`/clients/${client.id}/documents/${m.document.id}/file`} target="_blank" className="text-primary hover:underline">
                      {m.document.title}
                    </Link>
                  </p>
                ) : null}
                {m.resource ? (
                  <p className="mt-2 text-xs">
                    📎{" "}
                    <Link href={`/library/resources/${m.resource.id}/file`} target="_blank" className="text-primary hover:underline">
                      {m.resource.title}
                    </Link>
                  </p>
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
