import { verifyMagicLink } from "@/lib/auth/magic-link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PublicUploadForm } from "@/components/public/public-upload-form";

export const dynamic = "force-dynamic";

export default async function PublicUploadPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const verified = await verifyMagicLink(token, "DOCUMENT_UPLOAD");

  const doc = verified?.link.targetId
    ? await prisma.document.findFirst({ where: { id: verified.link.targetId, clientId: verified.client.id } })
    : null;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="text-2xl font-bold text-primary">Nutrimee</span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Transmettre un document</CardTitle>
            <CardDescription>
              {verified && doc
                ? `Document demandé : ${doc.title}`
                : "Ce lien est invalide ou a expiré. Contactez votre praticien."}
            </CardDescription>
          </CardHeader>
          {verified && doc && doc.status !== "RECEIVED" ? (
            <CardContent>
              <PublicUploadForm token={token} />
            </CardContent>
          ) : verified && doc?.status === "RECEIVED" ? (
            <CardContent>
              <p className="text-sm text-muted-foreground">Ce document a déjà été transmis. Merci !</p>
            </CardContent>
          ) : null}
        </Card>
      </div>
    </main>
  );
}
