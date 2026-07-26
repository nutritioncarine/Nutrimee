"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { storage } from "@/lib/storage";
import { logAudit } from "@/lib/audit";

// --- Consentement RGPD (données de santé) -----------------------------------
export async function recordConsentAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  await prisma.client.update({ where: { id: clientId }, data: { consentGivenAt: new Date() } });
  await logAudit({ practitionerId, action: "client.consent", entityType: "Client", entityId: clientId });
  revalidatePath(`/clients/${clientId}`);
}

// --- Droit à l'effacement (purge complète de la fiche + fichiers) -----------
export async function deleteClientAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  // Supprimer les fichiers stockés avant la purge en base (cascade Prisma).
  const docs = await prisma.document.findMany({
    where: { clientId, storageKey: { not: null } },
    select: { storageKey: true },
  });
  await Promise.all(docs.map((d) => (d.storageKey ? storage().delete(d.storageKey).catch(() => {}) : null)));

  await prisma.client.delete({ where: { id: clientId } });
  await logAudit({ practitionerId, action: "client.delete", entityType: "Client", entityId: clientId });

  revalidatePath("/clients");
  redirect("/clients");
}
