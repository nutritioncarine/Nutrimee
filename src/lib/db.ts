import { PrismaClient } from "@prisma/client";

// Singleton Prisma (évite d'épuiser les connexions en dev / hot-reload).
// PostgreSQL standard : aucune dépendance à un driver serverless propriétaire
// (voir CLAUDE.md §6.1 — migration OVH facile).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
