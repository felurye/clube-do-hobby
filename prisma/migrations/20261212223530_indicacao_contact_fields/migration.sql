-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('REMOTO', 'PRESENCIAL', 'DOMICILIO');

-- AlterTable
ALTER TABLE "indicacoes" ADD COLUMN     "phoneWhatsapp" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "serviceTypes" "ServiceType"[];
