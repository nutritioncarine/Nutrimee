"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { storage } from "@/lib/storage";
import { saveUpload } from "@/lib/storage/upload";
import type { ResourceType } from "@prisma/client";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const schema = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire."),
  type: z.enum(["RECIPE", "INFORMATION", "ADVICE", "OTHER"]),
});

export async function createResourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitionerId = await requireTenantId();
  const parsed = schema.safeParse({ title: formData.get("title"), type: formData.get("type") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Aucun fichier fourni." };

  try {
    const stored = await saveUpload(file, `practitioners/${practitionerId}/resources`);
    await prisma.resource.create({
      data: {
        practitionerId,
        type: parsed.data.type as ResourceType,
        title: parsed.data.title,
        storageKey: stored.key,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      },
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Échec de l'upload." };
  }

  revalidatePath("/library");
  return { ok: true };
}

export async function deleteResourceAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("resourceId") ?? "");
  const resource = await prisma.resource.findFirst({ where: { id, practitionerId } });
  if (resource) {
    await storage().delete(resource.storageKey).catch(() => {});
    await prisma.resource.delete({ where: { id: resource.id } });
  }
  revalidatePath("/library");
}
