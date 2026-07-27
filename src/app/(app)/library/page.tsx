import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import {
  createTemplateAction,
  duplicateTemplateAction,
  deleteTemplateAction,
} from "@/app/(app)/library/actions";
import { deleteResourceAction } from "@/app/(app)/library/resource-actions";
import { AddResourceDialog } from "@/components/library/add-resource-dialog";
import { RESOURCE_TYPE_LABEL } from "@/lib/resources/display";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { parseFields } from "@/lib/forms/schema";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const practitionerId = await requireTenantId();

  const [personal, standard, resources] = await Promise.all([
    prisma.formTemplate.findMany({
      where: { practitionerId, isLatest: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.formTemplate.findMany({
      where: { practitionerId: null, status: "STANDARD", isLatest: true },
      orderBy: { title: "asc" },
    }),
    prisma.resource.findMany({ where: { practitionerId }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Documents & ressources</h1>
          <p className="text-muted-foreground">Modèles de formulaires de consultation.</p>
        </div>
        <form action={createTemplateAction}>
          <Button type="submit">+ Nouveau modèle</Button>
        </form>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Mes modèles</h2>
        {personal.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aucun modèle personnel. Créez-en un ou dupliquez un modèle standard.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {personal.map((t) => (
              <Card key={t.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{t.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    {parseFields(t.fields).length} champ(s) · v{t.version}
                  </p>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <Link href={`/library/${t.id}`} className="font-medium text-primary hover:underline">
                      Modifier
                    </Link>
                    <form action={duplicateTemplateAction}>
                      <input type="hidden" name="templateId" value={t.id} />
                      <button type="submit" className="text-muted-foreground hover:text-foreground">
                        Dupliquer
                      </button>
                    </form>
                    <form action={deleteTemplateAction}>
                      <input type="hidden" name="templateId" value={t.id} />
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
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bibliothèque standard
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {standard.map((t) => (
            <Card key={t.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {parseFields(t.fields).length} champ(s) · non modifiable
                </p>
                {t.description ? <p className="text-sm text-muted-foreground">{t.description}</p> : null}
                <form action={duplicateTemplateAction}>
                  <input type="hidden" name="templateId" value={t.id} />
                  <button type="submit" className="text-sm font-medium text-primary hover:underline">
                    Copier pour personnaliser
                  </button>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Fiches & ressources
          </h2>
          <AddResourceDialog />
        </div>
        {resources.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aucune ressource. Ajoutez des fiches (recettes, informations, conseils…) à joindre à vos messages.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => (
              <Card key={r.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{r.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    {RESOURCE_TYPE_LABEL[r.type]} · {formatDate(r.createdAt)}
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm">
                    <a
                      href={`/library/resources/${r.id}/file`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      Ouvrir
                    </a>
                    <form action={deleteResourceAction}>
                      <input type="hidden" name="resourceId" value={r.id} />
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
      </section>
    </div>
  );
}
