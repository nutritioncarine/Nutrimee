"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { parseFields } from "@/lib/forms/schema";
import type { Prisma } from "@prisma/client";

// --- Créer une instance depuis un modèle -----------------------------------
export async function createInstanceAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const templateId = String(formData.get("templateId") ?? "");
  await getTenantClientOrThrow(clientId);

  // Modèle accessible = standard OU personnel du tenant. On fige la version utilisée.
  const template = await prisma.formTemplate.findFirst({
    where: { id: templateId, OR: [{ practitionerId: null }, { practitionerId }] },
  });
  if (!template) redirect(`/clients/${clientId}/formulaires`);

  const instance = await prisma.formInstance.create({
    data: { clientId, templateId, status: "DRAFT", answers: {} },
  });
  redirect(`/clients/${clientId}/formulaires/${instance.id}`);
}

// --- Enregistrer les réponses ----------------------------------------------
export async function saveInstanceAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const instanceId = String(formData.get("instanceId") ?? "");
  const complete = formData.get("complete") === "1";

  const instance = await prisma.formInstance.findFirst({
    where: { id: instanceId, client: { id: clientId, practitionerId } },
    include: { template: true },
  });
  if (!instance) redirect(`/clients/${clientId}/formulaires`);

  const fields = parseFields(instance.template.fields);
  const answers: Record<string, unknown> = {};
  for (const f of fields) {
    const name = `f_${f.id}`;
    if (f.type === "MULTI_CHOICE") {
      answers[f.id] = formData.getAll(name).map(String);
    } else if (f.type === "CHECKBOX") {
      answers[f.id] = formData.get(name) === "on";
    } else {
      const v = formData.get(name);
      answers[f.id] = v == null ? "" : String(v);
    }
  }

  await prisma.formInstance.update({
    where: { id: instance.id },
    data: {
      answers: answers as Prisma.InputJsonValue,
      status: complete ? "COMPLETED" : "DRAFT",
      completedAt: complete ? new Date() : null,
    },
  });
  revalidatePath(`/clients/${clientId}/formulaires/${instance.id}`);
  revalidatePath(`/clients/${clientId}/formulaires`);
}

// --- Supprimer une instance ------------------------------------------------
export async function deleteInstanceAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const clientId = String(formData.get("clientId") ?? "");
  const instanceId = String(formData.get("instanceId") ?? "");
  await prisma.formInstance.deleteMany({
    where: { id: instanceId, client: { id: clientId, practitionerId } },
  });
  revalidatePath(`/clients/${clientId}/formulaires`);
}
