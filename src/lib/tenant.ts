import "server-only";
import { prisma } from "@/lib/db";
import { requirePractitioner } from "@/lib/auth/current-user";
import type { Client } from "@prisma/client";

/**
 * Garde-fou d'isolation multi-tenant (voir CLAUDE.md §4 — RÈGLE CRITIQUE).
 * Renvoie l'identifiant du praticien authentifié. TOUTE requête sur des données
 * client DOIT être filtrée par ce `practitionerId`.
 */
export async function requireTenantId(): Promise<string> {
  const practitioner = await requirePractitioner();
  return practitioner.id;
}

/**
 * Charge un client en garantissant qu'il appartient au praticien authentifié.
 * Renvoie null si le client n'existe pas OU appartient à un autre praticien
 * (jamais de fuite inter-tenant, même en cas de mauvais id fourni).
 */
export async function getTenantClient(clientId: string): Promise<Client | null> {
  const practitionerId = await requireTenantId();
  return prisma.client.findFirst({ where: { id: clientId, practitionerId } });
}

/** Variante qui jette si le client n'est pas dans le périmètre du tenant. */
export async function getTenantClientOrThrow(clientId: string): Promise<Client> {
  const client = await getTenantClient(clientId);
  if (!client) throw new Error("Client introuvable ou hors périmètre.");
  return client;
}
