import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const resource = await prisma.resource.findFirst({ where: { id, practitionerId } });
  if (!resource) return new NextResponse("Introuvable", { status: 404 });

  const buffer = await storage().get(resource.storageKey);
  return new NextResponse(Buffer.from(buffer), {
    headers: {
      "Content-Type": resource.mimeType ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${resource.fileName}"`,
    },
  });
}
