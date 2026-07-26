import "server-only";
import { redirect } from "next/navigation";
import { serverEnv } from "@/lib/env";
import { requirePractitioner } from "@/lib/auth/current-user";
import type { Practitioner } from "@prisma/client";

function adminEmails(): string[] {
  return serverEnv()
    .ADMIN_EMAILS.split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string): boolean {
  return adminEmails().includes(email.toLowerCase());
}

/** Praticien authentifié ET admin plateforme (allowlist ADMIN_EMAILS). */
export async function requireAdmin(): Promise<Practitioner> {
  const practitioner = await requirePractitioner();
  if (!isAdminEmail(practitioner.email)) redirect("/dashboard");
  return practitioner;
}
