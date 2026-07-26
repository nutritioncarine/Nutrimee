import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireTenantId } from "@/lib/tenant";
import {
  updatePersonalInfoAction,
  updateHealthAction,
  updateObjectivesAction,
  updateUpcomingAction,
} from "@/app/(app)/clients/actions";
import { SectionForm, Field } from "@/components/clients/section-form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { computeBmi } from "@/lib/utils";
import { toDateInput } from "@/lib/clients/display";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const practitionerId = await requireTenantId();

  // ⚠️ Chargement filtré tenant (CLAUDE.md §4).
  const client = await prisma.client.findFirst({
    where: { id, practitionerId },
    include: {
      healthRecord: true,
      measures: { orderBy: { measuredAt: "desc" }, take: 1 },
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* --- Informations personnelles --- */}
        <SectionForm title="Informations personnelles" action={updatePersonalInfoAction} clientId={client.id}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prénom" htmlFor="firstName">
              <Input id="firstName" name="firstName" defaultValue={client.firstName} required />
            </Field>
            <Field label="Nom" htmlFor="lastName">
              <Input id="lastName" name="lastName" defaultValue={client.lastName} required />
            </Field>
          </div>
          <Field label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" defaultValue={client.email} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date de naissance" htmlFor="birthDate">
              <Input id="birthDate" name="birthDate" type="date" defaultValue={toDateInput(client.birthDate)} />
            </Field>
            <Field label="Sexe" htmlFor="sex">
              <Select id="sex" name="sex" defaultValue={client.sex ?? "UNSPECIFIED"}>
                <option value="UNSPECIFIED">Non précisé</option>
                <option value="FEMALE">Femme</option>
                <option value="MALE">Homme</option>
                <option value="OTHER">Autre</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Téléphone" htmlFor="phone">
              <Input id="phone" name="phone" defaultValue={client.phone ?? ""} />
            </Field>
            <Field label="Taille (cm)" htmlFor="heightCm">
              <Input id="heightCm" name="heightCm" type="number" step="0.1" defaultValue={client.heightCm ?? ""} />
            </Field>
          </div>
          <Field label="Adresse" htmlFor="address">
            <Input id="address" name="address" defaultValue={client.address ?? ""} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Profession / activité" htmlFor="profession">
              <Input id="profession" name="profession" defaultValue={client.profession ?? ""} />
            </Field>
            <Field label="Statut de suivi" htmlFor="status">
              <Select id="status" name="status" defaultValue={client.status}>
                <option value="ACTIVE">Actif</option>
                <option value="PAUSED">En pause</option>
                <option value="ENDED">Terminé</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Médecin traitant" htmlFor="gp">
              <Input id="gp" name="gp" defaultValue={client.gp ?? ""} />
            </Field>
            <Field label="Spécialistes (virgules)" htmlFor="specialists">
              <Input id="specialists" name="specialists" defaultValue={client.specialists ?? ""} />
            </Field>
          </div>
          <Field label="Notes internes (non transmises au client)" htmlFor="privateNotes">
            <Textarea id="privateNotes" name="privateNotes" defaultValue={client.privateNotes ?? ""} />
          </Field>
        </SectionForm>

        <div className="space-y-6">
          {/* --- Bloc santé (anamnèse) --- */}
          <SectionForm title="Santé (anamnèse)" action={updateHealthAction} clientId={client.id}>
            <Field label="Allergies / intolérances" htmlFor="allergies">
              <Textarea id="allergies" name="allergies" defaultValue={client.healthRecord?.allergies ?? ""} />
            </Field>
            <Field label="Antécédents médicaux" htmlFor="medicalHistory">
              <Textarea id="medicalHistory" name="medicalHistory" defaultValue={client.healthRecord?.medicalHistory ?? ""} />
            </Field>
            <Field label="Traitements en cours" htmlFor="currentTreatments">
              <Textarea id="currentTreatments" name="currentTreatments" defaultValue={client.healthRecord?.currentTreatments ?? ""} />
            </Field>
            <Field label="Antécédents familiaux" htmlFor="familyHistory">
              <Textarea id="familyHistory" name="familyHistory" defaultValue={client.healthRecord?.familyHistory ?? ""} />
            </Field>
          </SectionForm>

          {/* --- Objectifs & nutrition --- */}
          <SectionForm title="Objectifs & nutrition" action={updateObjectivesAction} clientId={client.id}>
            <Field label="Objectifs du client" htmlFor="goals">
              <Textarea id="goals" name="goals" defaultValue={client.goals ?? ""} />
            </Field>
            <Field label="Poids cible (kg)" htmlFor="targetWeightKg">
              <Input id="targetWeightKg" name="targetWeightKg" type="number" step="0.1" defaultValue={client.targetWeightKg ?? ""} />
            </Field>
            <Field label="Préférences alimentaires" htmlFor="foodPreferences">
              <Textarea id="foodPreferences" name="foodPreferences" defaultValue={client.foodPreferences ?? ""} />
            </Field>
            <Field label="Restrictions" htmlFor="foodRestrictions">
              <Textarea id="foodRestrictions" name="foodRestrictions" defaultValue={client.foodRestrictions ?? ""} />
            </Field>
            <Field label="Notes (praticien)" htmlFor="nutritionNotes">
              <Textarea id="nutritionNotes" name="nutritionNotes" defaultValue={client.nutritionNotes ?? ""} />
            </Field>
          </SectionForm>

          {/* --- À venir --- */}
          <SectionForm title="À venir" action={updateUpcomingAction} clientId={client.id}>
            <Field label="Prochain RDV" htmlFor="nextAppointmentAt">
              <Input id="nextAppointmentAt" name="nextAppointmentAt" type="date" defaultValue={toDateInput(client.nextAppointmentAt)} />
            </Field>
            <Field label="À voir ensemble au prochain RDV" htmlFor="nextAppointmentTopics">
              <Textarea
                id="nextAppointmentTopics"
                name="nextAppointmentTopics"
                defaultValue={client.nextAppointmentTopics ?? ""}
                placeholder="Repris dans le mail de rappel automatique (J-14)."
              />
            </Field>
            <Field label="Notes pour le futur" htmlFor="futureNotes">
              <Textarea id="futureNotes" name="futureNotes" defaultValue={client.futureNotes ?? ""} />
            </Field>
          </SectionForm>
        </div>
      </div>
    </div>
  );
}
