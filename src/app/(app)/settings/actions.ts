"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requirePractitioner } from "@/lib/auth/current-user";
import { saveUpload } from "@/lib/storage/upload";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const optional = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null));

const profileSchema = z.object({
  profession: optional,
  bio: optional,
  city: optional,
  postalCode: optional,
  country: optional,
  phone: optional,
});

// --- Profil public ----------------------------------------------------------
export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitioner = await requirePractitioner();

  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const specialties = String(formData.get("specialties") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const listedInDirectory = formData.get("listedInDirectory") === "on";

  await prisma.practitioner.update({
    where: { id: practitioner.id },
    data: { ...parsed.data, specialties, listedInDirectory },
  });
  revalidatePath("/settings/profile");
  return { ok: true };
}

// --- Validation de compte : SIRET + justificatifs + contrôle auto ----------
const SIRET_RE = /^\d{14}$/;

export async function submitVerificationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitioner = await requirePractitioner();

  const siret = String(formData.get("siret") ?? "").replace(/\s/g, "");
  const identity = formData.get("identity");
  const diploma = formData.get("diploma");
  if (!(identity instanceof File) || !(diploma instanceof File)) {
    return { error: "Les deux justificatifs (identité + diplôme) sont requis." };
  }

  try {
    const idFile = await saveUpload(identity, `practitioners/${practitioner.id}/verification`);
    const dipFile = await saveUpload(diploma, `practitioners/${practitioner.id}/verification`);

    // Contrôle automatique : format des fichiers OK (saveUpload a validé) + SIRET cohérent.
    const siretOk = SIRET_RE.test(siret);

    await prisma.$transaction([
      prisma.practitionerVerificationDoc.create({
        data: { practitionerId: practitioner.id, kind: "identity", storageKey: idFile.key, fileName: idFile.fileName, autoCheckPassed: true },
      }),
      prisma.practitionerVerificationDoc.create({
        data: { practitionerId: practitioner.id, kind: "diploma", storageKey: dipFile.key, fileName: dipFile.fileName, autoCheckPassed: siretOk },
      }),
      prisma.practitioner.update({
        where: { id: practitioner.id },
        data: {
          siret: siret || null,
          // Auto-approbation si SIRET cohérent ; sinon fallback revue manuelle.
          verificationStatus: siretOk ? "AUTO_APPROVED" : "MANUAL_REVIEW",
        },
      }),
    ]);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Échec de l'envoi des justificatifs." };
  }

  revalidatePath("/settings/verification");
  return { ok: true };
}
