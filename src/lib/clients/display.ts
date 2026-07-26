import type { FollowUpStatus } from "@prisma/client";

export const STATUS_LABEL: Record<FollowUpStatus, string> = {
  ACTIVE: "Actif",
  PAUSED: "En pause",
  ENDED: "Terminé",
};

export const STATUS_BADGE: Record<FollowUpStatus, string> = {
  ACTIVE: "bg-primary/10 text-primary",
  PAUSED: "bg-amber-100 text-amber-700",
  ENDED: "bg-muted text-muted-foreground",
};

export const SEX_LABEL: Record<string, string> = {
  FEMALE: "Femme",
  MALE: "Homme",
  OTHER: "Autre",
  UNSPECIFIED: "Non précisé",
};

/** Format date FR (jj/mm/aaaa) ou "—". */
export function formatDate(d: Date | null | undefined): string {
  if (!d) return "—";
  return new Intl.DateTimeFormat("fr-FR").format(new Date(d));
}

/** Valeur pour <input type="date"> (aaaa-mm-jj) ou "". */
export function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}
