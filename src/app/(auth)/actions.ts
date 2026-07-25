"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, passwordIssues } from "@/lib/auth/password";
import { generateTotpSecret, verifyTotp } from "@/lib/auth/totp";
import {
  setSession,
  readSession,
  clearSession,
  clearDeviceCookie,
  readDeviceCookie,
  setDeviceCookie,
  newDeviceToken,
  hashToken,
  DEVICE_MAX_AGE,
} from "@/lib/auth/session";

export interface ActionState {
  error?: string;
}

// --- Inscription praticien -------------------------------------------------
export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const profession = String(formData.get("profession") ?? "").trim() || null;

  if (!email || !password || !firstName || !lastName) {
    return { error: "Tous les champs obligatoires doivent être renseignés." };
  }
  const pwIssues = passwordIssues(password);
  if (pwIssues.length) return { error: "Mot de passe trop faible : " + pwIssues.join(" ") };

  const existing = await prisma.practitioner.findUnique({ where: { email } });
  if (existing) return { error: "Cet email est déjà utilisé." };

  const practitioner = await prisma.practitioner.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      firstName,
      lastName,
      profession,
      // Secret 2FA pré-généré ; activation confirmée à l'écran de setup.
      twoFactorSecret: generateTotpSecret(),
    },
  });

  // Session en attente de 2FA → écran d'activation obligatoire.
  await setSession(practitioner.id, "2fa");
  redirect("/two-factor/setup");
}

// --- Connexion étape 1 : email + mot de passe ------------------------------
export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email et mot de passe requis." };

  const practitioner = await prisma.practitioner.findUnique({ where: { email } });
  if (!practitioner || !(await verifyPassword(password, practitioner.passwordHash))) {
    return { error: "Email ou mot de passe incorrect." };
  }

  // 2FA non encore activée → forcer l'activation.
  if (!practitioner.twoFactorEnabledAt) {
    if (!practitioner.twoFactorSecret) {
      await prisma.practitioner.update({
        where: { id: practitioner.id },
        data: { twoFactorSecret: generateTotpSecret() },
      });
    }
    await setSession(practitioner.id, "2fa");
    redirect("/two-factor/setup");
  }

  // Appareil de confiance valide → on saute la 2FA.
  const deviceRaw = await readDeviceCookie();
  if (deviceRaw) {
    const device = await prisma.trustedDevice.findFirst({
      where: {
        practitionerId: practitioner.id,
        tokenHash: hashToken(deviceRaw),
        expiresAt: { gt: new Date() },
      },
    });
    if (device) {
      await prisma.trustedDevice.update({
        where: { id: device.id },
        data: { lastUsedAt: new Date() },
      });
      await setSession(practitioner.id, "full");
      redirect("/dashboard");
    }
  }

  // Sinon → étape 2FA.
  await setSession(practitioner.id, "2fa");
  redirect("/two-factor");
}

async function pendingPractitionerId(): Promise<string> {
  const session = await readSession();
  if (!session) redirect("/login");
  return session.sub;
}

async function trustThisDevice(practitionerId: string, label?: string): Promise<void> {
  const { raw, hash } = newDeviceToken();
  await prisma.trustedDevice.create({
    data: {
      practitionerId,
      tokenHash: hash,
      label: label?.slice(0, 120),
      expiresAt: new Date(Date.now() + DEVICE_MAX_AGE * 1000),
    },
  });
  await setDeviceCookie(raw);
}

// --- Connexion étape 2 : vérification du code 2FA --------------------------
export async function verifyTwoFactorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const code = String(formData.get("code") ?? "");
  const trust = formData.get("trust") === "on";
  const id = await pendingPractitionerId();

  const practitioner = await prisma.practitioner.findUnique({ where: { id } });
  if (!practitioner?.twoFactorSecret) return { error: "Configuration 2FA introuvable." };
  if (!verifyTotp(code, practitioner.twoFactorSecret)) return { error: "Code incorrect ou expiré." };

  if (trust) await trustThisDevice(practitioner.id);
  await setSession(practitioner.id, "full");
  redirect("/dashboard");
}

// --- Activation de la 2FA (onboarding) -------------------------------------
export async function setupTwoFactorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const code = String(formData.get("code") ?? "");
  const trust = formData.get("trust") === "on";
  const id = await pendingPractitionerId();

  const practitioner = await prisma.practitioner.findUnique({ where: { id } });
  if (!practitioner?.twoFactorSecret) return { error: "Configuration 2FA introuvable." };
  if (!verifyTotp(code, practitioner.twoFactorSecret)) return { error: "Code incorrect. Réessayez." };

  await prisma.practitioner.update({
    where: { id: practitioner.id },
    data: { twoFactorEnabledAt: new Date() },
  });

  if (trust) await trustThisDevice(practitioner.id);
  await setSession(practitioner.id, "full");
  redirect("/dashboard");
}

// --- Déconnexion -----------------------------------------------------------
export async function logoutAction(): Promise<void> {
  await clearSession();
  await clearDeviceCookie();
  redirect("/login");
}
