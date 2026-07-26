import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/billing";
import { serverEnv } from "@/lib/env";
import type { SubscriptionStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

// Mappe le statut Stripe vers notre enum métier.
function mapStatus(s: Stripe.Subscription.Status): SubscriptionStatus {
  switch (s) {
    case "active":
    case "trialing":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "unpaid":
      return "READ_ONLY";
    case "canceled":
    case "incomplete_expired":
      return "CANCELED";
    default:
      return "PAST_DUE";
  }
}

const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  const secret = serverEnv().STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return new NextResponse("Webhook non configuré", { status: 400 });

  let event: Stripe.Event;
  try {
    const raw = await req.text();
    event = stripe().webhooks.constructEvent(raw, sig, secret);
  } catch {
    return new NextResponse("Signature invalide", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.client_reference_id) {
        await prisma.practitioner.update({
          where: { id: s.client_reference_id },
          data: {
            subscriptionStatus: "ACTIVE",
            stripeCustomerId: typeof s.customer === "string" ? s.customer : undefined,
            stripeSubscriptionId: typeof s.subscription === "string" ? s.subscription : undefined,
          },
        });
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const status = mapStatus(sub.status);
      await prisma.practitioner.updateMany({
        where: { stripeCustomerId: customerId },
        data: {
          subscriptionStatus: status,
          // Échec/annulation → lecture seule pendant 6 mois (voir CLAUDE.md §6.0).
          readOnlyUntil:
            status === "READ_ONLY" || status === "CANCELED" ? new Date(Date.now() + SIX_MONTHS_MS) : null,
        },
      });
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
