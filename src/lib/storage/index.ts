import { promises as fs } from "node:fs";
import path from "node:path";
import { serverEnv } from "@/lib/env";

/**
 * Abstraction de stockage de fichiers (S3-compatible).
 * Dev : driver "local" (disque). Prod : driver "s3" → OVH Object Storage HDS.
 * ⚠️ Le code métier ne doit JAMAIS appeler un SDK propriétaire directement,
 * seulement cette interface (voir CLAUDE.md §6.1).
 */
export interface Storage {
  put(key: string, data: Buffer, contentType?: string): Promise<void>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

// --- Driver local (dev uniquement) ---------------------------------------
class LocalStorage implements Storage {
  private root = path.join(process.cwd(), ".storage");

  private full(key: string) {
    return path.join(this.root, key);
  }

  async put(key: string, data: Buffer): Promise<void> {
    const file = this.full(key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, data);
  }

  async get(key: string): Promise<Buffer> {
    return fs.readFile(this.full(key));
  }

  async delete(key: string): Promise<void> {
    await fs.rm(this.full(key), { force: true });
  }

  async exists(key: string): Promise<boolean> {
    try {
      await fs.access(this.full(key));
      return true;
    } catch {
      return false;
    }
  }
}

// --- Driver S3 (OVH HDS en prod) -----------------------------------------
// Implémentation branchée lors de la migration (dépendance @aws-sdk/client-s3
// ajoutée à ce moment-là). On échoue explicitement tant que non configuré.
class S3StorageNotConfigured implements Storage {
  private fail(): never {
    throw new Error(
      "STORAGE_DRIVER=s3 : driver S3 (OVH HDS) non encore branché. " +
        "À implémenter lors de la migration (voir CLAUDE.md §6.1).",
    );
  }
  put() { return this.fail(); }
  get() { return this.fail(); }
  delete() { return this.fail(); }
  exists() { return this.fail(); }
}

let instance: Storage | null = null;

export function storage(): Storage {
  if (instance) return instance;
  const { STORAGE_DRIVER } = serverEnv();
  instance = STORAGE_DRIVER === "s3" ? new S3StorageNotConfigured() : new LocalStorage();
  return instance;
}
