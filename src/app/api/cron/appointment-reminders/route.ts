import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { sendAppointmentReminder } from "@/lib/emails";
import { formatDate } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Rappel RDV J-14 (cahier des charges §4.6) : email au client 2 semaines avant le
 * « prochain RDV », praticien en Cci, incluant « à voir au prochain RDV ».
 * Déclenché quotidiennement par Vercel Cron (voir vercel.json).
 */
export async function GET(req: NextRequest) {
  const secret = serverEnv().CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Non autorisé", { status: 401 });
  }

  const now = new Date();
  const horizon = new Date(now.getTime() + FOURTEEN_DAYS_MS);

  const clients = await prisma.client.findMany({
    where: {
      nextAppointmentAt: { gt: now, lte: horizon },
      reminderSentAt: null,
      status: { not: "ENDED" },
    },
    include: { practitioner: { select: { email: true } } },
  });

  let sent = 0;
  for (const c of clients) {
    try {
      await sendAppointmentReminder({
        to: c.email,
        bcc: c.practitioner.email, // praticien en Cci
        clientName: c.firstName,
        dateStr: formatDate(c.nextAppointmentAt),
        topics: c.nextAppointmentTopics,
      });
      await prisma.client.update({ where: { id: c.id }, data: { reminderSentAt: new Date() } });
      sent += 1;
    } catch {
      // on continue avec les suivants
    }
  }

  return NextResponse.json({ processed: clients.length, sent });
}
