import Link from "next/link";
import { requirePractitioner } from "@/lib/auth/current-user";
import { ProfileForm } from "@/components/settings/profile-form";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const p = await requirePractitioner();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mon profil public</h1>
        <p className="text-muted-foreground">
          Ces informations alimentent votre fiche dans l&apos;annuaire public.{" "}
          <Link href="/settings/verification" className="text-primary hover:underline">
            Validation du compte
          </Link>
        </p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <ProfileForm
            defaults={{
              profession: p.profession ?? "",
              specialties: p.specialties.join(", "),
              bio: p.bio ?? "",
              city: p.city ?? "",
              postalCode: p.postalCode ?? "",
              country: p.country ?? "",
              phone: p.phone ?? "",
              listedInDirectory: p.listedInDirectory,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
