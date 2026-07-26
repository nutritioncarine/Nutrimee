"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";

export async function approveVerificationAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("practitionerId") ?? "");
  await prisma.practitioner.update({ where: { id }, data: { verificationStatus: "APPROVED" } });
  revalidatePath("/admin/verifications");
}

export async function rejectVerificationAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("practitionerId") ?? "");
  await prisma.practitioner.update({ where: { id }, data: { verificationStatus: "REJECTED" } });
  revalidatePath("/admin/verifications");
}
