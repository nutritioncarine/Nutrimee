import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { FormField } from "../src/lib/forms/field-types";

const prisma = new PrismaClient();

const asJson = (fields: FormField[]): Prisma.InputJsonValue =>
  fields as unknown as Prisma.InputJsonValue;

// --- Bibliothèque de modèles standards (non modifiables, copiables) --------
const STANDARD_TEMPLATES: {
  id: string;
  groupId: string;
  title: string;
  description: string;
  fields: FormField[];
}[] = [
  {
    id: "tpl-preconsultation-v1",
    groupId: "grp-preconsultation",
    title: "Questionnaire pré-consultation",
    description: "À remplir par le client en amont du premier rendez-vous.",
    fields: [
      { id: "motif", type: "LONG_TEXT", label: "Quel est le motif de votre consultation ?", required: true },
      { id: "objectifs", type: "MULTI_CHOICE", label: "Vos objectifs", options: ["Perte de poids", "Gain d'énergie", "Amélioration du sommeil", "Digestion", "Performance sportive"] },
      { id: "sommeil", type: "SCALE", label: "Qualité de votre sommeil", min: 0, max: 10 },
      { id: "stress", type: "SCALE", label: "Niveau de stress ressenti", min: 0, max: 10 },
      { id: "activite", type: "SINGLE_CHOICE", label: "Activité physique", options: ["Sédentaire", "Légère", "Modérée", "Intense"] },
      { id: "allergies", type: "LONG_TEXT", label: "Allergies / intolérances connues" },
    ],
  },
  {
    id: "tpl-bilan-alimentaire-v1",
    groupId: "grp-bilan-alimentaire",
    title: "Bilan alimentaire (rappel de 24 h)",
    description: "Décrivez vos repas d'une journée type.",
    fields: [
      { id: "petit-dejeuner", type: "LONG_TEXT", label: "Petit-déjeuner" },
      { id: "dejeuner", type: "LONG_TEXT", label: "Déjeuner" },
      { id: "diner", type: "LONG_TEXT", label: "Dîner" },
      { id: "collations", type: "LONG_TEXT", label: "Collations / grignotages" },
      { id: "hydratation", type: "SHORT_TEXT", label: "Hydratation (litres d'eau / jour)" },
      { id: "alcool", type: "SINGLE_CHOICE", label: "Consommation d'alcool", options: ["Jamais", "Occasionnelle", "Régulière", "Quotidienne"] },
    ],
  },
  {
    id: "tpl-suivi-symptomes-v1",
    groupId: "grp-suivi-symptomes",
    title: "Suivi des symptômes",
    description: "À remplir régulièrement pour objectiver l'évolution.",
    fields: [
      { id: "date", type: "DATE", label: "Date du relevé", required: true },
      { id: "fatigue", type: "SCALE", label: "Fatigue", min: 0, max: 10 },
      { id: "digestion", type: "SCALE", label: "Confort digestif", min: 0, max: 10 },
      { id: "humeur", type: "SCALE", label: "Humeur", min: 0, max: 10 },
      { id: "remarques", type: "LONG_TEXT", label: "Remarques libres" },
    ],
  },
];

async function seedStandardTemplates() {
  for (const t of STANDARD_TEMPLATES) {
    await prisma.formTemplate.upsert({
      where: { id: t.id },
      update: { title: t.title, description: t.description, fields: asJson(t.fields) },
      create: {
        id: t.id,
        groupId: t.groupId,
        version: 1,
        isLatest: true,
        status: "STANDARD",
        practitionerId: null,
        title: t.title,
        description: t.description,
        fields: asJson(t.fields),
      },
    });
  }
  console.info(`✔ ${STANDARD_TEMPLATES.length} modèles standards.`);
}

// --- Praticien de démonstration + clients fictifs --------------------------
// ⚠️ Données FICTIVES uniquement (voir CLAUDE.md §6.1 — pas de vraie donnée santé).
async function seedDemo() {
  const email = "demo@nutrimee.app";
  const practitioner = await prisma.practitioner.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash: await bcrypt.hash("Demo123456", 12),
      firstName: "Carine",
      lastName: "Démo",
      profession: "Naturopathe",
      city: "Lyon",
      subscriptionStatus: "TRIALING",
      // 2FA non activée : la première connexion démo redirige vers l'écran d'activation.
    },
  });

  const existing = await prisma.client.count({ where: { practitionerId: practitioner.id } });
  if (existing > 0) {
    console.info("✔ Données démo déjà présentes.");
    return;
  }

  const client = await prisma.client.create({
    data: {
      practitionerId: practitioner.id,
      firstName: "Julie",
      lastName: "Martin",
      email: "julie.martin@example.com",
      heightCm: 168,
      status: "ACTIVE",
      goals: "Perte de poids, gain d'énergie",
      targetWeightKg: 62,
      consentGivenAt: new Date(),
      healthRecord: {
        create: {
          allergies: "Lactose",
          medicalHistory: "RAS",
          currentTreatments: "Aucun",
          familyHistory: "Diabète type 2 (père)",
        },
      },
      measures: {
        create: [
          { measuredAt: new Date("2026-05-01"), weightKg: 72, fatMassKg: 24, leanMassKg: 46, waistCm: 84, bmi: 25.5 },
          { measuredAt: new Date("2026-06-01"), weightKg: 70, fatMassKg: 22.5, leanMassKg: 46, waistCm: 82, bmi: 24.8 },
          { measuredAt: new Date("2026-07-01"), weightKg: 68.5, fatMassKg: 21, leanMassKg: 46.5, waistCm: 80, bmi: 24.3 },
        ],
      },
      protocolLines: {
        create: [
          { supplement: "Magnésium bisglycinate", brand: "MarqueA", dosage: "300 mg/jour", startDate: new Date("2026-05-01"), goal: "Gestion du stress" },
          { supplement: "Vitamine D3", brand: "MarqueB", dosage: "2000 UI/jour", startDate: new Date("2026-05-01"), goal: "Soutien immunitaire" },
        ],
      },
    },
  });

  console.info(`✔ Praticien démo (${email} / Demo123456) + client ${client.firstName}.`);
}

async function main() {
  await seedStandardTemplates();
  await seedDemo();
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
