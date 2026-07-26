import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { FormBuilder } from "@/components/forms/form-builder";
import { parseFields } from "@/lib/forms/schema";

export const dynamic = "force-dynamic";

export default async function TemplateEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  // Modèle personnel du tenant, dernière version modifiable uniquement.
  const template = await prisma.formTemplate.findFirst({
    where: { id, practitionerId, status: "PERSONAL", isLatest: true },
  });
  if (!template) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/library" className="text-sm text-muted-foreground hover:text-primary">
          ← Documents & ressources
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Constructeur de formulaire</h1>
        <p className="text-muted-foreground">
          Modifier ce modèle n&apos;affecte pas les formulaires déjà générés (versioning).
        </p>
      </div>
      <FormBuilder
        templateId={template.id}
        title={template.title}
        description={template.description ?? ""}
        initialFields={parseFields(template.fields)}
      />
    </div>
  );
}
