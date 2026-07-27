"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { sendNewMessage } from "@/lib/emails";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const messageSchema = z.object({
  body: z.string().trim().min(1, "Le message ne peut pas être vide."),
  documentId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null)),
  cc: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "L'adresse en copie (Cc) est invalide."),
});

// Messagerie strictement praticien → client (sens unique, cahier des charges §4.12).
export async function sendMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const client = await getTenantClientOrThrow(clientId);

  const parsed = messageSchema.safeParse({
    body: formData.get("body"),
    documentId: formData.get("documentId"),
    cc: formData.get("cc"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Message invalide." };

  // Si une pièce jointe est fournie, elle doit appartenir au même client.
  let documentId = parsed.data.documentId;
  if (documentId) {
    const doc = await prisma.document.findFirst({ where: { id: documentId, clientId } });
    if (!doc) documentId = null;
  }

  await prisma.message.create({
    data: { clientId, practitionerId, body: parsed.data.body, documentId },
  });

  const practitioner = await prisma.practitioner.findUnique({ where: { id: practitionerId } });
  await sendNewMessage({
    to: client.email,
    cc: parsed.data.cc ?? undefined,
    clientName: client.firstName,
    practitionerName: practitioner ? `${practitioner.firstName} ${practitioner.lastName}` : "Votre praticien",
    body: parsed.data.body,
  }).catch(() => {});

  revalidatePath(`/clients/${clientId}/messagerie`);
  return { ok: true };
}
