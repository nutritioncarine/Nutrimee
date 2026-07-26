"use server";

import { prisma } from "@/lib/db";
import { verifyMagicLink, consumeMagicLink } from "@/lib/auth/magic-link";
import { saveUpload } from "@/lib/storage/upload";

export interface PublicUploadState {
  error?: string;
  ok?: boolean;
}

/** Upload d'un document par le client via lien magique (sans compte). */
export async function clientUploadAction(_prev: PublicUploadState, formData: FormData): Promise<PublicUploadState> {
  const token = String(formData.get("token") ?? "");
  const verified = await verifyMagicLink(token, "DOCUMENT_UPLOAD");
  if (!verified || !verified.link.targetId) return { error: "Lien invalide ou expiré." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Aucun fichier fourni." };

  // La cible (document) doit appartenir au client du lien (isolation).
  const doc = await prisma.document.findFirst({
    where: { id: verified.link.targetId, clientId: verified.client.id },
  });
  if (!doc) return { error: "Document introuvable." };

  try {
    const stored = await saveUpload(file, `clients/${verified.client.id}/documents`);
    await prisma.document.update({
      where: { id: doc.id },
      data: {
        status: "RECEIVED",
        storageKey: stored.key,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        receivedAt: new Date(),
      },
    });
    await consumeMagicLink(verified.link.id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Échec de l'upload." };
  }

  return { ok: true };
}
