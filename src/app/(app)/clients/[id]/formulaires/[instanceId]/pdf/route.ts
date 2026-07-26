import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { parseFields } from "@/lib/forms/schema";
import { buildFormPdf } from "@/lib/forms/pdf";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; instanceId: string }> },
) {
  const { id, instanceId } = await params;
  const practitionerId = await requireTenantId();

  // ⚠️ Filtre tenant : instance chargée seulement si le client appartient au praticien.
  const instance = await prisma.formInstance.findFirst({
    where: { id: instanceId, client: { id, practitionerId } },
    include: { template: true, client: { select: { firstName: true, lastName: true } } },
  });
  if (!instance) return new NextResponse("Introuvable", { status: 404 });

  const pdf = await buildFormPdf({
    templateTitle: instance.template.title,
    clientName: `${instance.client.lastName.toUpperCase()} ${instance.client.firstName}`,
    filledOn: formatDate(instance.completedAt ?? instance.updatedAt),
    fields: parseFields(instance.template.fields),
    answers: (instance.answers ?? {}) as Record<string, unknown>,
  });

  const fileName = `formulaire-${instance.template.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.pdf`;
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName}"`,
    },
  });
}
