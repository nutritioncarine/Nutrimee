"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireTenantId, getTenantClientOrThrow } from "@/lib/tenant";
import {
  createClientSchema,
  personalInfoSchema,
  healthSchema,
  objectivesSchema,
  upcomingSchema,
} from "@/lib/clients/validation";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

function firstError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Données invalides.";
}

// --- Création ---------------------------------------------------------------
export async function createClientAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const practitionerId = await requireTenantId();
  const parsed = createClientSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
  });
  if (!parsed.success) return { error: firstError(parsed.error) };

  const client = await prisma.client.create({
    data: { ...parsed.data, practitionerId },
  });
  revalidatePath("/clients");
  redirect(`/clients/${client.id}`);
}

// --- Informations personnelles ---------------------------------------------
export async function updatePersonalInfoAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId); // garde tenant

  const parsed = personalInfoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  await prisma.client.update({ where: { id: clientId }, data: parsed.data });
  revalidatePath(`/clients/${clientId}`);
  return { ok: true };
}

// --- Bloc santé (anamnèse) --------------------------------------------------
export async function updateHealthAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  const parsed = healthSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  await prisma.healthRecord.upsert({
    where: { clientId },
    update: parsed.data,
    create: { clientId, ...parsed.data },
  });
  revalidatePath(`/clients/${clientId}`);
  return { ok: true };
}

// --- Objectifs & nutrition --------------------------------------------------
export async function updateObjectivesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  const parsed = objectivesSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  await prisma.client.update({ where: { id: clientId }, data: parsed.data });
  revalidatePath(`/clients/${clientId}`);
  return { ok: true };
}

// --- Bloc "À venir" ---------------------------------------------------------
export async function updateUpcomingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientId = String(formData.get("clientId") ?? "");
  await getTenantClientOrThrow(clientId);

  const parsed = upcomingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  await prisma.client.update({ where: { id: clientId }, data: parsed.data });
  revalidatePath(`/clients/${clientId}`);
  return { ok: true };
}
