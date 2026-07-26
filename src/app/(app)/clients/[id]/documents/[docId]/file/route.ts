import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> },
) {
  const { id, docId } = await params;
  const practitionerId = await requireTenantId();

  const doc = await prisma.document.findFirst({
    where: { id: docId, client: { id, practitionerId } },
  });
  if (!doc || !doc.storageKey) return new NextResponse("Introuvable", { status: 404 });

  const buffer = await storage().get(doc.storageKey);
  return new NextResponse(Buffer.from(buffer), {
    headers: {
      "Content-Type": doc.mimeType ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${doc.fileName ?? "document"}"`,
    },
  });
}
