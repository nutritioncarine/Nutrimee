import Link from "next/link";
import { notFound } from "next/navigation";
import type { FormInstanceStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { deleteInstanceAction } from "@/app/(app)/clients/[id]/form-actions";
import { NewInstanceDialog, type TemplateOption } from "@/components/forms/new-instance-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<FormInstanceStatus, string> = {
  DRAFT: "Brouillon",
  SHARED: "Partagé",
  COMPLETED: "Rempli",
};

const STATUS_BADGE: Record<FormInstanceStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  SHARED: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-primary/10 text-primary",
};

export default async function FormulairesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    select: { id: true },
  });
  if (!client) notFound();

  const [instances, personal, standard] = await Promise.all([
    prisma.formInstance.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: "desc" },
      include: { template: { select: { title: true } } },
    }),
    prisma.formTemplate.findMany({
      where: { practitionerId, isLatest: true },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
    prisma.formTemplate.findMany({
      where: { practitionerId: null, status: "STANDARD", isLatest: true },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
  ]);

  const templates: TemplateOption[] = [
    ...personal.map((t) => ({ ...t, standard: false })),
    ...standard.map((t) => ({ ...t, standard: true })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Formulaires de consultation</h2>
        <NewInstanceDialog clientId={client.id} templates={templates} />
      </div>

      {instances.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Aucun formulaire. Créez-en un à partir d&apos;un modèle.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {instances.map((inst) => (
            <Card key={inst.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <Link
                    href={`/clients/${client.id}/formulaires/${inst.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:text-primary hover:underline"
                  >
                    {inst.template.title} ↗
                  </Link>
                  <p className="text-xs text-muted-foreground">Créé le {formatDate(inst.createdAt)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[inst.status]}`}>
                    {STATUS_LABEL[inst.status]}
                  </span>
                  <form action={deleteInstanceAction}>
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="instanceId" value={inst.id} />
                    <button type="submit" className="text-xs text-muted-foreground hover:text-destructive">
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
