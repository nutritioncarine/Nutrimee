"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { saveUpload } from "@/lib/storage/upload";
import { sanitizeHtml, htmlTextLength } from "@/lib/sanitize-html";
import { sendNewMessage } from "@/lib/emails";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Messagerie strictement praticien → client (sens unique, cahier des charges §4.12).
export async function sendMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const client = await getTenantClientOrThrow(clientId);

  const rawBody = String(formData.get("body") ?? "");
  if (htmlTextLength(rawBody) === 0) return { error: "Le message ne peut pas être vide." };
  const body = sanitizeHtml(rawBody);

  const cc = String(formData.get("cc") ?? "").trim() || null;
  if (cc && !EMAIL_RE.test(cc)) return { error: "L'adresse en copie (Cc) est invalide." };

  // Pièce jointe : depuis le PC (upload → document du client) OU depuis la bibliothèque.
  let documentId: string | null = null;
  let resourceId: string | null = null;

  const file = formData.get("file");
  const pickedResource = String(formData.get("resourceId") ?? "").trim() || null;

  if (file instanceof File && file.size > 0) {
    try {
      const stored = await saveUpload(file, `clients/${clientId}/documents`);
      const doc = await prisma.document.create({
        data: {
          clientId,
          kind: "OTHER",
          status: "RECEIVED",
          title: stored.fileName,
          storageKey: stored.key,
          fileName: stored.fileName,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          receivedAt: new Date(),
        },
      });
      documentId = doc.id;
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Échec de la pièce jointe." };
    }
  } else if (pickedResource) {
    const resource = await prisma.resource.findFirst({ where: { id: pickedResource, practitionerId } });
    if (resource) resourceId = resource.id;
  }

  await prisma.message.create({
    data: { clientId, practitionerId, body, documentId, resourceId },
  });

  const practitioner = await prisma.practitioner.findUnique({ where: { id: practitionerId } });
  await sendNewMessage({
    to: client.email,
    cc: cc ?? undefined,
    clientName: client.firstName,
    practitionerName: practitioner ? `${practitioner.firstName} ${practitioner.lastName}` : "Votre praticien",
    body,
  }).catch(() => {});

  revalidatePath(`/clients/${clientId}/messagerie`);
  return { ok: true };
}
