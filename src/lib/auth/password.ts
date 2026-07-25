import bcrypt from "bcryptjs";

const ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Règles de complexité minimales (voir cahier des charges §2.4). */
export function passwordIssues(plain: string): string[] {
  const issues: string[] = [];
  if (plain.length < 10) issues.push("Au moins 10 caractères.");
  if (!/[a-z]/.test(plain)) issues.push("Au moins une minuscule.");
  if (!/[A-Z]/.test(plain)) issues.push("Au moins une majuscule.");
  if (!/[0-9]/.test(plain)) issues.push("Au moins un chiffre.");
  return issues;
}
