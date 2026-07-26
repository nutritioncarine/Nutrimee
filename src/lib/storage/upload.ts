import "server-only";
import { randomUUID } from "node:crypto";
import { storage } from "@/lib/storage";

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 Mo

export const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export interface StoredFile {
  key: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Valide et stocke un fichier uploadé via l'adaptateur Storage (dev local → OVH HDS).
 * ⚠️ TODO migration : brancher un scan antivirus avant stockage (cahier des charges §4.9).
 */
export async function saveUpload(file: File, keyPrefix: string): Promise<StoredFile> {
  if (!file || file.size === 0) throw new Error("Aucun fichier fourni.");
  if (file.size > MAX_FILE_BYTES) throw new Error("Fichier trop volumineux (max 10 Mo).");
  if (!ALLOWED_MIME.has(file.type)) throw new Error("Format de fichier non autorisé.");

  const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(0, 120) || "fichier";
  const key = `${keyPrefix}/${randomUUID()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await storage().put(key, buffer, file.type);

  return { key, fileName: file.name, mimeType: file.type, sizeBytes: file.size };
}
