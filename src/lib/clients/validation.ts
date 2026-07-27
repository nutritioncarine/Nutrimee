import { z } from "zod";

const optionalStr = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null));

const optionalFloat = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && !Number.isNaN(Number(v)) ? Number(v) : null));

const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? new Date(v) : null));

export const followUpStatus = z.enum(["ACTIVE", "PAUSED", "ENDED"]);
export const sexEnum = z.enum(["FEMALE", "MALE", "OTHER", "UNSPECIFIED"]);

export const createClientSchema = z.object({
  firstName: z.string().trim().min(1, "Le prénom est obligatoire."),
  lastName: z.string().trim().min(1, "Le nom est obligatoire."),
  email: z.string().trim().email("Email invalide."),
});

export const personalInfoSchema = z.object({
  firstName: z.string().trim().min(1, "Le prénom est obligatoire."),
  lastName: z.string().trim().min(1, "Le nom est obligatoire."),
  email: z.string().trim().email("Email invalide."),
  birthDate: optionalDate,
  phone: optionalStr,
  address: optionalStr,
  heightCm: optionalFloat,
  profession: optionalStr,
  gp: optionalStr,
  specialists: optionalStr,
  status: followUpStatus,
  privateNotes: optionalStr,
}).extend({
  // Le select "sexe" peut renvoyer "" → on le traite comme non renseigné.
  sex: z.preprocess((v) => (v ? v : undefined), sexEnum.optional()),
});

export const healthSchema = z.object({
  allergies: optionalStr,
  medicalHistory: optionalStr,
  currentTreatments: optionalStr,
  familyHistory: optionalStr,
});

export const objectivesSchema = z.object({
  goals: optionalStr,
  targetWeightKg: optionalFloat,
  foodPreferences: optionalStr,
  foodRestrictions: optionalStr,
  nutritionNotes: optionalStr,
});

export const upcomingSchema = z.object({
  nextAppointmentAt: optionalDate,
  nextAppointmentTopics: optionalStr,
  futureNotes: optionalStr,
});

const requiredDate = z
  .string()
  .trim()
  .min(1, "La date est obligatoire.")
  .transform((v) => new Date(v));

export const measureSchema = z.object({
  measuredAt: requiredDate,
  weightKg: optionalFloat,
  fatMassKg: optionalFloat,
  leanMassKg: optionalFloat,
  waistCm: optionalFloat,
});

export const protocolSchema = z.object({
  supplement: z.string().trim().min(1, "Le complément est obligatoire."),
  brand: optionalStr,
  dosage: optionalStr,
  startDate: optionalDate,
  endDate: optionalDate,
  goal: optionalStr,
  notes: optionalStr,
});
