import "server-only";
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import type { MagicLink, MagicLinkPurpose, Client } from "@prisma/client";

function hash(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

const DEFAULT_TTL_MINUTES = 7 * 24 * 60; // 7 jours

export interface CreatedMagicLink {
  raw: string;
  link: MagicLink;
}

export async function createMagicLink(input: {
  clientId: string;
  purpose: MagicLinkPurpose;
  targetId?: string | null;
  ttlMinutes?: number;
}): Promise<CreatedMagicLink> {
  const raw = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + (input.ttlMinutes ?? DEFAULT_TTL_MINUTES) * 60 * 1000);
  const link = await prisma.magicLink.create({
    data: {
      clientId: input.clientId,
      purpose: input.purpose,
      targetId: input.targetId ?? null,
      tokenHash: hash(raw),
      expiresAt,
    },
  });
  return { raw, link };
}

export interface VerifiedMagicLink {
  link: MagicLink;
  client: Client;
}

/** Vérifie un token : non expiré, non consommé, et du bon usage. Renvoie null sinon. */
export async function verifyMagicLink(
  raw: string,
  purpose: MagicLinkPurpose,
): Promise<VerifiedMagicLink | null> {
  const link = await prisma.magicLink.findFirst({
    where: { tokenHash: hash(raw), purpose, usedAt: null, expiresAt: { gt: new Date() } },
    include: { client: true },
  });
  if (!link) return null;
  const { client, ...rest } = link;
  return { link: rest, client };
}

export async function consumeMagicLink(id: string): Promise<void> {
  await prisma.magicLink.update({ where: { id }, data: { usedAt: new Date() } });
}
