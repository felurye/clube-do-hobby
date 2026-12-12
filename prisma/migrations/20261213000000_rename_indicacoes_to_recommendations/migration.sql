-- Renomeia para inglês sem recriar nada: as linhas existentes são mantidas.
BEGIN;
ALTER TABLE "indicacoes" RENAME TO "recommendations";
ALTER TABLE "recommendations" RENAME CONSTRAINT "indicacoes_pkey" TO "recommendations_pkey";
ALTER TABLE "recommendations" RENAME CONSTRAINT "indicacoes_categoryId_fkey" TO "recommendations_categoryId_fkey";
ALTER TABLE "recommendations" RENAME CONSTRAINT "indicacoes_authorId_fkey" TO "recommendations_authorId_fkey";
ALTER INDEX "indicacoes_categoryId_idx" RENAME TO "recommendations_categoryId_idx";
ALTER INDEX "indicacoes_city_neighborhood_idx" RENAME TO "recommendations_city_neighborhood_idx";

ALTER TABLE "reviews" RENAME COLUMN "indicacaoId" TO "recommendationId";
ALTER TABLE "reviews" RENAME CONSTRAINT "reviews_indicacaoId_fkey" TO "reviews_recommendationId_fkey";
ALTER INDEX "reviews_indicacaoId_authorId_key" RENAME TO "reviews_recommendationId_authorId_key";

ALTER TABLE "comments" RENAME COLUMN "indicacaoId" TO "recommendationId";
ALTER TABLE "comments" RENAME CONSTRAINT "comments_indicacaoId_fkey" TO "comments_recommendationId_fkey";
ALTER INDEX "comments_indicacaoId_idx" RENAME TO "comments_recommendationId_idx";

ALTER TABLE "reports" RENAME COLUMN "indicacaoId" TO "recommendationId";
ALTER TABLE "reports" RENAME CONSTRAINT "reports_indicacaoId_fkey" TO "reports_recommendationId_fkey";

ALTER TYPE "ReportTargetType" RENAME VALUE 'INDICACAO' TO 'RECOMMENDATION';
ALTER TYPE "ServiceType" RENAME VALUE 'REMOTO' TO 'REMOTE';
ALTER TYPE "ServiceType" RENAME VALUE 'PRESENCIAL' TO 'IN_PERSON';
ALTER TYPE "ServiceType" RENAME VALUE 'DOMICILIO' TO 'HOME_VISIT';
COMMIT;
