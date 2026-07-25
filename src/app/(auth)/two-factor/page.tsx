import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TwoFactorForm } from "@/components/auth/two-factor-form";

export const dynamic = "force-dynamic";

export default async function TwoFactorPage() {
  const session = await readSession();
  if (!session) redirect("/login");
  if (session.step === "full") redirect("/dashboard");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vérification en deux étapes</CardTitle>
        <CardDescription>
          Saisissez le code à 6 chiffres de votre application d&apos;authentification.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TwoFactorForm mode="verify" />
      </CardContent>
    </Card>
  );
}
