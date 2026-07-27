-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('RECIPE', 'INFORMATION', 'ADVICE', 'OTHER');

-- AlterTable (note libre de protocole)
ALTER TABLE "ProtocolLine" ADD COLUMN "notes" TEXT;

-- AlterTable (pièce jointe ressource sur les messages)
ALTER TABLE "Message" ADD COLUMN "resourceId" TEXT;

-- CreateTable (bibliothèque de ressources)
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "practitionerId" TEXT NOT NULL,
    "type" "ResourceType" NOT NULL DEFAULT 'OTHER',
    "title" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resource_practitionerId_type_idx" ON "Resource"("practitionerId", "type");

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_practitionerId_fkey" FOREIGN KEY ("practitionerId") REFERENCES "Practitioner"("id") ON DELETE CASCADE ON UPDATE CASCADE;
