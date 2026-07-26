"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePractitioner } from "@/lib/auth/current-user";
import { stripe, stripeConfigured } from "@/lib/billing";
import { appUrl } from "@/lib/emails";
import { serverEnv } from "@/lib/env";

async function ensureCustomer(practitionerId: string, email: string, name: string): Promise<string> {
  const p = await prisma.practitioner.findUnique({ where: { id: practitionerId } });
  if (p?.stripeCustomerId) return p.stripeCustomerId;
  const customer = await stripe().customers.create({ email, name });
  await prisma.practitioner.update({ where: { id: practitionerId }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

export async function createCheckoutSessionAction(): Promise<void> {
  const practitioner = await requirePractitioner();
  if (!stripeConfigured()) redirect("/settings/billing?error=stripe");

  const customerId = await ensureCustomer(
    practitioner.id,
    practitioner.email,
    `${practitioner.firstName} ${practitioner.lastName}`,
  );

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: practitioner.id,
    line_items: [{ price: serverEnv().STRIPE_PRICE_ID, quantity: 1 }],
    success_url: appUrl("/settings/billing?success=1"),
    cancel_url: appUrl("/settings/billing"),
    // Factures + TVA gérées par Stripe.
    automatic_tax: { enabled: true },
  });

  if (session.url) redirect(session.url);
  redirect("/settings/billing?error=stripe");
}

export async function openBillingPortalAction(): Promise<void> {
  const practitioner = await requirePractitioner();
  if (!practitioner.stripeCustomerId) redirect("/settings/billing");
  const portal = await stripe().billingPortal.sessions.create({
    customer: practitioner.stripeCustomerId,
    return_url: appUrl("/settings/billing"),
  });
  redirect(portal.url);
}
