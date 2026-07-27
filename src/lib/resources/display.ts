import type { ResourceType } from "@prisma/client";

export const RESOURCE_TYPE_LABEL: Record<ResourceType, string> = {
  RECIPE: "Recette",
  INFORMATION: "Information",
  ADVICE: "Conseils",
  OTHER: "Autre",
};

export const RESOURCE_TYPES: ResourceType[] = ["RECIPE", "INFORMATION", "ADVICE", "OTHER"];
