import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

// Export RGPD (portabilité) : toutes les données d'une fiche client, en JSON.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    include: {
      healthRecord: true,
      measures: { orderBy: { measuredAt: "asc" } },
      protocolLines: { orderBy: { startDate: "asc" } },
      formInstances: { include: { template: { select: { title: true, version: true } } } },
      documents: { select: { title: true, kind: true, status: true, fileName: true, receivedAt: true } },
      messages: { select: { body: true, sentAt: true } },
    },
  });
  if (!client) return new NextResponse("Introuvable", { status: 404 });

  await logAudit({ practitionerId, action: "client.export", entityType: "Client", entityId: id });

  const fileName = `export-${client.lastName}-${client.firstName}.json`.toLowerCase().replace(/[^a-z0-9.\-]+/g, "-");
  return new NextResponse(JSON.stringify(client, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
