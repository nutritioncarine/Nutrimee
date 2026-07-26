import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { saveInstanceAction, shareInstanceAction } from "@/app/(app)/clients/[id]/form-actions";
import { parseFields } from "@/lib/forms/schema";
import { FormFieldInput } from "@/components/forms/form-field-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function FillFormPage({
  params,
}: {
  params: Promise<{ id: string; instanceId: string }>;
}) {
  const { id, instanceId } = await params;
  const practitionerId = await requireTenantId();

  const instance = await prisma.formInstance.findFirst({
    where: { id: instanceId, client: { id, practitionerId } },
    include: { template: true },
  });
  if (!instance) notFound();

  const fields = parseFields(instance.template.fields);
  const answers = (instance.answers ?? {}) as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href={`/clients/${id}/formulaires`} className="text-sm text-muted-foreground hover:text-primary">
            ← Formulaires
          </Link>
          <h2 className="mt-1 text-lg font-semibold">{instance.template.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <form action={shareInstanceAction}>
            <input type="hidden" name="clientId" value={id} />
            <input type="hidden" name="instanceId" value={instance.id} />
            <Button variant="outline" size="sm" type="submit">
              Partager au client
            </Button>
          </form>
          <Link href={`/clients/${id}/formulaires/${instance.id}/pdf`} target="_blank">
            <Button variant="outline" size="sm">
              Exporter en PDF
            </Button>
          </Link>
        </div>
      </div>
      {instance.status === "SHARED" ? (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
          Formulaire partagé au client — en attente de remplissage.
        </p>
      ) : null}

      <Card>
        <CardContent className="pt-6">
          <form action={saveInstanceAction} className="space-y-5">
            <input type="hidden" name="clientId" value={id} />
            <input type="hidden" name="instanceId" value={instance.id} />

            {fields.map((f) => (
              <FormFieldInput key={f.id} field={f} value={answers[f.id]} />
            ))}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button type="submit" name="complete" value="0" variant="outline">
                Enregistrer le brouillon
              </Button>
              <Button type="submit" name="complete" value="1">
                Enregistrer &amp; marquer rempli
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
