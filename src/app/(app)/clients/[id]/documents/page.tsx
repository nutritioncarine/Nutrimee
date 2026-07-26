import Link from "next/link";
import { notFound } from "next/navigation";
import type { DocumentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { deleteDocumentAction } from "@/app/(app)/clients/[id]/document-actions";
import { RequestDocumentDialog } from "@/components/documents/request-document-dialog";
import { UploadDocumentDialog } from "@/components/documents/upload-document-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<DocumentStatus, string> = {
  REQUESTED: "Demandé",
  RECEIVED: "Reçu",
};
const STATUS_BADGE: Record<DocumentStatus, string> = {
  REQUESTED: "bg-amber-100 text-amber-700",
  RECEIVED: "bg-primary/10 text-primary",
};

export default async function DocumentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    select: { id: true, documents: { orderBy: { requestedAt: "desc" } } },
  });
  if (!client) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Documents</h2>
        <div className="flex gap-2">
          <RequestDocumentDialog clientId={client.id} />
          <UploadDocumentDialog clientId={client.id} />
        </div>
      </div>

      {client.documents.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Aucun document. Demandez-en un au client ou uploadez un fichier.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {client.documents.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {doc.kind === "IDENTITY" ? "Pièce d'identité" : "Autre"} ·{" "}
                    {doc.status === "RECEIVED" ? `Reçu le ${formatDate(doc.receivedAt)}` : `Demandé le ${formatDate(doc.requestedAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className={`rounded-full px-2.5 py-0.5 font-medium ${STATUS_BADGE[doc.status]}`}>
                    {STATUS_LABEL[doc.status]}
                  </span>
                  {doc.status === "RECEIVED" && doc.storageKey ? (
                    <Link
                      href={`/clients/${client.id}/documents/${doc.id}/file`}
                      target="_blank"
                      className="font-medium text-primary hover:underline"
                    >
                      Télécharger
                    </Link>
                  ) : null}
                  <form action={deleteDocumentAction}>
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="documentId" value={doc.id} />
                    <button type="submit" className="text-muted-foreground hover:text-destructive">
                      Supprimer
                    </button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
