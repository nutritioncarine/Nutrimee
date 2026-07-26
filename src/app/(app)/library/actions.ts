"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { fieldsSchema, templateMetaSchema, emptyField } from "@/lib/forms/schema";
import type { Prisma } from "@prisma/client";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const asJson = (v: unknown) => v as Prisma.InputJsonValue;

// --- Créer un modèle vierge (personnel) ------------------------------------
export async function createTemplateAction(): Promise<void> {
  const practitionerId = await requireTenantId();
  const tpl = await prisma.formTemplate.create({
    data: {
      practitionerId,
      groupId: randomUUID(),
      version: 1,
      isLatest: true,
      status: "PERSONAL",
      title: "Nouveau modèle",
      fields: asJson([emptyField(randomUUID())]),
    },
  });
  redirect(`/library/${tpl.id}`);
}

// --- Dupliquer un modèle (standard ou personnel) → nouveau modèle personnel -
export async function duplicateTemplateAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const sourceId = String(formData.get("templateId") ?? "");

  // Accessible = standard (practitionerId null) OU personnel du tenant.
  const source = await prisma.formTemplate.findFirst({
    where: { id: sourceId, OR: [{ practitionerId: null }, { practitionerId }] },
  });
  if (!source) redirect("/library");

  const copy = await prisma.formTemplate.create({
    data: {
      practitionerId,
      groupId: randomUUID(),
      version: 1,
      isLatest: true,
      status: "PERSONAL",
      title: `Copie de ${source.title}`,
      description: source.description,
      fields: asJson(source.fields),
    },
  });
  redirect(`/library/${copy.id}`);
}

// --- Mettre à jour un modèle personnel (avec versioning) -------------------
export async function updateTemplateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("templateId") ?? "");

  const meta = templateMetaSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
  });
  if (!meta.success) return { error: meta.error.issues[0]?.message ?? "Titre invalide." };

  let fields: unknown;
  try {
    fields = JSON.parse(String(formData.get("fields") ?? "[]"));
  } catch {
    return { error: "Structure des champs invalide." };
  }
  const parsedFields = fieldsSchema.safeParse(fields);
  if (!parsedFields.success) return { error: parsedFields.error.issues[0]?.message ?? "Champs invalides." };

  // Modèle personnel du tenant, dernière version uniquement.
  const tpl = await prisma.formTemplate.findFirst({
    where: { id, practitionerId, status: "PERSONAL", isLatest: true },
  });
  if (!tpl) return { error: "Modèle introuvable ou non modifiable." };

  const usedCount = await prisma.formInstance.count({ where: { templateId: tpl.id } });

  const data = {
    title: meta.data.title,
    description: meta.data.description ?? null,
    fields: asJson(parsedFields.data),
  };

  if (usedCount > 0) {
    // Déjà utilisé → nouvelle version ; les instances existantes restent figées.
    const next = await prisma.$transaction(async (tx) => {
      await tx.formTemplate.update({ where: { id: tpl.id }, data: { isLatest: false } });
      return tx.formTemplate.create({
        data: {
          practitionerId,
          groupId: tpl.groupId,
          version: tpl.version + 1,
          isLatest: true,
          status: "PERSONAL",
          ...data,
        },
      });
    });
    revalidatePath("/library");
    redirect(`/library/${next.id}`);
  }

  await prisma.formTemplate.update({ where: { id: tpl.id }, data });
  revalidatePath("/library");
  revalidatePath(`/library/${tpl.id}`);
  return { ok: true };
}

// --- Supprimer un modèle personnel -----------------------------------------
export async function deleteTemplateAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("templateId") ?? "");

  const used = await prisma.formInstance.count({
    where: { template: { id, practitionerId } },
  });
  // On ne supprime pas un modèle déjà utilisé (préserve l'historique des instances).
  if (used === 0) {
    await prisma.formTemplate.deleteMany({ where: { id, practitionerId, status: "PERSONAL" } });
  }
  revalidatePath("/library");
}
