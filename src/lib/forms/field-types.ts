// Types de champs du moteur de formulaires (voir cahier des charges §4.10).
// La structure des champs d'un FormTemplate est stockée en JSON conforme à ce type.

export type FieldType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "SINGLE_CHOICE"
  | "MULTI_CHOICE"
  | "SCALE" // échelle numérique 0-10
  | "CHECKBOX"
  | "DATE";

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required?: boolean;
  options?: string[]; // pour SINGLE_CHOICE / MULTI_CHOICE
  min?: number; // pour SCALE
  max?: number; // pour SCALE
  help?: string;
}
