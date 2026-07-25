export type ClassValue = string | number | null | false | undefined;

/** Petit helper de composition de classes (sans dépendance externe). */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

/** IMC = poids(kg) / taille(m)². Voir CLAUDE.md §5. */
export function computeBmi(weightKg: number, heightCm: number): number | null {
  if (!weightKg || !heightCm) return null;
  const m = heightCm / 100;
  if (m <= 0) return null;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}
