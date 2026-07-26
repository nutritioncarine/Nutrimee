"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import { computeBmi } from "@/lib/utils";
import { measureSchema, protocolSchema } from "@/lib/clients/validation";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Données invalides.";

// --- Mesures de suivi -------------------------------------------------------
export async function addMeasureAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  const client = await getTenantClientOrThrow(clientId); // garde tenant

  const parsed = measureSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { weightKg, ...rest } = parsed.data;
  // IMC = poids / taille² (voir CLAUDE.md §5), calculé si taille + poids connus.
  const bmi = weightKg && client.heightCm ? computeBmi(weightKg, client.heightCm) : null;

  await prisma.followUpMeasure.create({
    data: { clientId, weightKg, bmi, ...rest },
  });
  revalidatePath(`/clients/${clientId}`);
  return { ok: true };
}

export async function deleteMeasureAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("measureId") ?? "");
  const clientId = String(formData.get("clientId") ?? "");
  // Suppression seulement si la mesure appartient à un client du tenant.
  await prisma.followUpMeasure.deleteMany({
    where: { id, client: { id: clientId, practitionerId } },
  });
  revalidatePath(`/clients/${clientId}`);
}

// --- Protocole --------------------------------------------------------------
export async function addProtocolLineAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  const parsed = protocolSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  await prisma.protocolLine.create({ data: { clientId, ...parsed.data } });
  revalidatePath(`/clients/${clientId}/protocole`);
  return { ok: true };
}

export async function endProtocolLineAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("lineId") ?? "");
  const clientId = String(formData.get("clientId") ?? "");
  await prisma.protocolLine.updateMany({
    where: { id, client: { id: clientId, practitionerId } },
    data: { endDate: new Date() },
  });
  revalidatePath(`/clients/${clientId}/protocole`);
}

export async function deleteProtocolLineAction(formData: FormData): Promise<void> {
  const practitionerId = await requireTenantId();
  const id = String(formData.get("lineId") ?? "");
  const clientId = String(formData.get("clientId") ?? "");
  await prisma.protocolLine.deleteMany({
    where: { id, client: { id: clientId, practitionerId } },
  });
  revalidatePath(`/clients/${clientId}/protocole`);
}
