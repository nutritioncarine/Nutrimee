import { z } from "zod";
import type { FieldType, FormField } from "./field-types";

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  SHORT_TEXT: "Texte court",
  LONG_TEXT: "Texte long",
  SINGLE_CHOICE: "Choix unique",
  MULTI_CHOICE: "Choix multiple",
  SCALE: "Échelle numérique",
  CHECKBOX: "Case à cocher",
  DATE: "Date",
};

export const FIELD_TYPES = Object.keys(FIELD_TYPE_LABELS) as FieldType[];

export const CHOICE_TYPES: FieldType[] = ["SINGLE_CHOICE", "MULTI_CHOICE"];

const fieldSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["SHORT_TEXT", "LONG_TEXT", "SINGLE_CHOICE", "MULTI_CHOICE", "SCALE", "CHECKBOX", "DATE"]),
  label: z.string().trim().min(1, "Chaque champ doit avoir un libellé."),
  required: z.boolean().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  help: z.string().optional(),
});

export const fieldsSchema = z.array(fieldSchema).min(1, "Ajoutez au moins un champ.");

export const templateMetaSchema = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire."),
  description: z.string().trim().optional(),
});

/** Coerce le JSON Prisma en FormField[] typé (tolérant). */
export function parseFields(json: unknown): FormField[] {
  const result = fieldsSchema.safeParse(json);
  return result.success ? (result.data as FormField[]) : [];
}

/** Champ vierge par défaut pour le constructeur. */
export function emptyField(id: string): FormField {
  return { id, type: "SHORT_TEXT", label: "", required: false };
}
