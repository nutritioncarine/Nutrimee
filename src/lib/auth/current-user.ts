import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { readSession } from "@/lib/auth/session";
import type { Practitioner } from "@prisma/client";

/** Praticien pleinement authentifié (session "full"), sinon null. */
export async function getCurrentPractitioner(): Promise<Practitioner | null> {
  const session = await readSession();
  if (!session || session.step !== "full") return null;
  const practitioner = await prisma.practitioner.findUnique({ where: { id: session.sub } });
  return practitioner ?? null;
}

/** Idem, mais redirige vers /login si non authentifié. À utiliser dans les pages protégées. */
export async function requirePractitioner(): Promise<Practitioner> {
  const practitioner = await getCurrentPractitioner();
  if (!practitioner) redirect("/login");
  return practitioner;
}
