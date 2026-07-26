import "server-only";
import { prisma } from "@/lib/db";

/**
 * Journal d'accès RGPD : qui a fait quoi sur quelle fiche, quand (cahier des charges §2.3).
 * Best-effort : ne jamais faire échouer l'action métier si le log échoue.
 */
export async function logAudit(input: {
  practitionerId: string;
  action: string;
  entityType: string;
  entityId: string;
  ip?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        practitionerId: input.practitionerId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        ip: input.ip ?? null,
      },
    });
  } catch {
    // silencieux
  }
}
