import Image from "next/image";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { readSession } from "@/lib/auth/session";
import { totpQrDataUrl } from "@/lib/auth/totp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TwoFactorForm } from "@/components/auth/two-factor-form";

export const dynamic = "force-dynamic";

export default async function TwoFactorSetupPage() {
  const session = await readSession();
  if (!session) redirect("/login");

  const practitioner = await prisma.practitioner.findUnique({ where: { id: session.sub } });
  if (!practitioner?.twoFactorSecret) redirect("/login");
  if (practitioner.twoFactorEnabledAt && session.step === "full") redirect("/dashboard");

  const qr = await totpQrDataUrl(practitioner.email, practitioner.twoFactorSecret);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activer la double authentification</CardTitle>
        <CardDescription>
          Scannez ce QR code avec Google Authenticator, Authy, etc., puis saisissez le code généré.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          {/* Data-URL locale : dimensions explicites, pas d'optimisation distante. */}
          <Image src={qr} alt="QR code 2FA" width={200} height={200} unoptimized className="rounded-md border" />
        </div>
        <p className="break-all rounded-md bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
          Clé manuelle : {practitioner.twoFactorSecret}
        </p>
        <TwoFactorForm mode="setup" />
      </CardContent>
    </Card>
  );
}
