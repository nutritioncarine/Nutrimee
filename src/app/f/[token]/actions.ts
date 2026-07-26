"use server";

import { prisma } from "@/lib/db";
import { verifyMagicLink, consumeMagicLink } from "@/lib/auth/magic-link";
import { parseFields } from "@/lib/forms/schema";
import type { Prisma } from "@prisma/client";

export interface PublicFormState {
  error?: string;
  ok?: boolean;
}

/** Remplissage d'un formulaire par le client via lien magique (sans compte). */
export async function clientFillAction(_prev: PublicFormState, formData: FormData): Promise<PublicFormState> {
  const token = String(formData.get("token") ?? "");
  const verified = await verifyMagicLink(token, "FORM_FILL");
  if (!verified || !verified.link.targetId) return { error: "Lien invalide ou expiré." };

  const instance = await prisma.formInstance.findFirst({
    where: { id: verified.link.targetId, clientId: verified.client.id },
    include: { template: true },
  });
  if (!instance) return { error: "Formulaire introuvable." };

  const fields = parseFields(instance.template.fields);
  const answers: Record<string, unknown> = {};
  for (const f of fields) {
    const name = `f_${f.id}`;
    if (f.type === "MULTI_CHOICE") answers[f.id] = formData.getAll(name).map(String);
    else if (f.type === "CHECKBOX") answers[f.id] = formData.get(name) === "on";
    else answers[f.id] = String(formData.get(name) ?? "");
  }

  await prisma.formInstance.update({
    where: { id: instance.id },
    data: { answers: answers as Prisma.InputJsonValue, status: "COMPLETED", completedAt: new Date() },
  });
  await consumeMagicLink(verified.link.id);
  return { ok: true };
}
