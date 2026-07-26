import { verifyMagicLink } from "@/lib/auth/magic-link";
import { prisma } from "@/lib/db";
import { parseFields } from "@/lib/forms/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PublicFillForm } from "@/components/public/public-fill-form";

export const dynamic = "force-dynamic";

export default async function PublicFillPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const verified = await verifyMagicLink(token, "FORM_FILL");

  const instance = verified?.link.targetId
    ? await prisma.formInstance.findFirst({
        where: { id: verified.link.targetId, clientId: verified.client.id },
        include: { template: true },
      })
    : null;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="mb-6 text-center">
          <span className="text-2xl font-bold text-primary">Nutrimee</span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{instance ? instance.template.title : "Formulaire indisponible"}</CardTitle>
            <CardDescription>
              {instance
                ? "Merci de répondre aux questions ci-dessous."
                : "Ce lien est invalide ou a expiré. Contactez votre praticien."}
            </CardDescription>
          </CardHeader>
          {instance ? (
            <CardContent>
              <PublicFillForm
                token={token}
                fields={parseFields(instance.template.fields)}
                answers={(instance.answers ?? {}) as Record<string, unknown>}
              />
            </CardContent>
          ) : null}
        </Card>
      </div>
    </main>
  );
}
