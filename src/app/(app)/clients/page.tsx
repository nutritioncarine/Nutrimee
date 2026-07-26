import Link from "next/link";
import type { Prisma, FollowUpStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { NewClientDialog } from "@/components/clients/new-client-dialog";
import { ClientsToolbar } from "@/components/clients/clients-toolbar";
import { STATUS_LABEL, STATUS_BADGE, formatDate } from "@/lib/clients/display";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const VALID_STATUS = ["ACTIVE", "PAUSED", "ENDED"];

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const practitionerId = await requireTenantId();
  const { q = "", status = "" } = await searchParams;

  // ⚠️ Filtre tenant obligatoire (CLAUDE.md §4).
  const where: Prisma.ClientWhereInput = { practitionerId };
  if (VALID_STATUS.includes(status)) where.status = status as FollowUpStatus;
  if (q.trim()) {
    where.OR = [
      { firstName: { contains: q, mode: "insensitive" } },
      { lastName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const clients = await prisma.client.findMany({
    where,
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      status: true,
      nextAppointmentAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mes clients</h1>
          <p className="text-muted-foreground">{clients.length} client(s)</p>
        </div>
        <NewClientDialog />
      </div>

      <ClientsToolbar q={q} status={status} />

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50 text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Nom</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Prochain RDV</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                  Aucun client. Cliquez sur « Ajouter un client » pour commencer.
                </td>
              </tr>
            ) : (
              clients.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/clients/${c.id}`} className="hover:text-primary hover:underline">
                      {c.lastName.toUpperCase()} {c.firstName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.email}</td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_BADGE[c.status])}>
                      {STATUS_LABEL[c.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(c.nextAppointmentAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
