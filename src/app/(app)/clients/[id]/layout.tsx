import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import { ClientTabs } from "@/components/clients/client-tabs";
import { computeBmi } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      heightCm: true,
      measures: { orderBy: { measuredAt: "desc" }, take: 1, select: { weightKg: true } },
    },
  });
  if (!client) notFound();

  const lastWeight = client.measures[0]?.weightKg ?? null;
  const bmi = lastWeight && client.heightCm ? computeBmi(lastWeight, client.heightCm) : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/clients" className="text-sm text-muted-foreground hover:text-primary">
          ← Mes clients
        </Link>
        <h1 className="mt-1 text-2xl font-bold">
          {client.lastName.toUpperCase()} {client.firstName}
        </h1>
        <p className="text-muted-foreground">
          {client.email}
          {client.heightCm ? ` · ${client.heightCm} cm` : ""}
          {bmi ? ` · IMC ${bmi}` : ""}
        </p>
      </div>
      <ClientTabs clientId={client.id} />
      {children}
    </div>
  );
}
