import "server-only";
import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

/** Essai gratuit : le praticien peut gérer jusqu'à N clients sans abonnement actif. */
export const FREE_TRIAL_CLIENT_LIMIT = 3;

let client: Stripe | null = null;

export function stripe(): Stripe {
  if (client) return client;
  const key = serverEnv().STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY non configuré.");
  client = new Stripe(key);
  return client;
}

export function stripeConfigured(): boolean {
  return Boolean(serverEnv().STRIPE_SECRET_KEY && serverEnv().STRIPE_PRICE_ID);
}

/**
 * Un abonnement inactif (essai) autorise l'écriture tant que la limite d'essai
 * n'est pas dépassée. READ_ONLY / CANCELED bloquent toute écriture (hors migration).
 */
export function canAddClient(status: string, currentClientCount: number): boolean {
  if (status === "READ_ONLY" || status === "CANCELED") return false;
  if (status === "TRIALING") return currentClientCount < FREE_TRIAL_CLIENT_LIMIT;
  return true; // ACTIVE / PAST_DUE (période de grâce)
}
