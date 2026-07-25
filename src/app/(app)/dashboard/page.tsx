import { requirePractitioner } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const practitioner = await requirePractitioner();

  // ⚠️ Requête filtrée par tenant (practitionerId) — voir CLAUDE.md §4.
  const [activeClients, totalClients] = await Promise.all([
    prisma.client.count({ where: { practitionerId: practitioner.id, status: "ACTIVE" } }),
    prisma.client.count({ where: { practitionerId: practitioner.id } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bonjour {practitioner.firstName} 👋</h1>
        <p className="text-muted-foreground">Aperçu de votre activité.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Clients actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{activeClients}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total clients</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalClients}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Abonnement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold capitalize">{practitioner.subscriptionStatus.toLowerCase()}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
