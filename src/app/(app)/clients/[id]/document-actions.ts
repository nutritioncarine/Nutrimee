"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { storage } from "@/lib/storage";
import { saveUpload } from "@/lib/storage/upload";
import { createMagicLink } from "@/lib/auth/magic-link";
import { sendDocumentRequest, appUrl } from "@/lib/emails";
import type { DocumentKind } from "@prisma/client";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const requestSchema = z.object({
  title: z.string().trim().min(1, "Le titre du document est obligatoire."),
  kind: z.enum(["IDENTITY", "OTHER"]),
});

// --- Demander un document au client (email + lien magique) ------------------
export async function requestDocumentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  const client = await getTenantClientOrThrow(clientId);

  const parsed = requestSchema.safeParse({ title: formData.get("title"), kind: formData.get("kind") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const doc = await prisma.document.create({
    data: { clientId, title: parsed.data.title, kind: parsed.data.kind as DocumentKind, status: "REQUESTED" },
  });

  const { raw } = await createMagicLink({ clientId, purpose: "DOCUMENT_UPLOAD", targetId: doc.id });
  await sendDocumentRequest({
    to: client.email,
    clientName: `${client.firstName}`,
    documentTitle: doc.title,
    url: appUrl(`/d/${raw}`),
  });

  revalidatePath(`/clients/${clientId}/documents`);
  return { ok: true };
}

// --- Upload manuel par le praticien (document reçu par un autre canal) -------
export async function uploadDocumentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  const title = String(formData.get("title") ?? "").trim();
  const kind = (String(formData.get("kind") ?? "OTHER") as DocumentKind) || "OTHER";
  const file = formData.get("file");
  if (!title) return { error: "Le titre est obligatoire." };
  if (!(file instanceof File)) return { error: "Aucun fichier fourni." };

  try {
    const stored = await saveUpload(file, `clients/${clientId}/documents`);
    await prisma.document.create({
      data: {
        clientId,
        title,
        kind,
        status: "RECEIVED",
        storageKey: stored.key,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        receivedAt: new Date(),
      },
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Échec de l'upload." };
  }

  revalidatePath(`/clients/${clientId}/documents`);
  return { ok: true };
}

// --- Suppression (corbeille) ------------------------------------------------
export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const documentId = String(formData.get("documentId") ?? "");

  const doc = await prisma.document.findFirst({
    where: { id: documentId, client: { id: clientId, practitionerId } },
  });
  if (doc) {
    if (doc.storageKey) await storage().delete(doc.storageKey).catch(() => {});
    await prisma.document.delete({ where: { id: doc.id } });
  }
  revalidatePath(`/clients/${clientId}/documents`);
}
