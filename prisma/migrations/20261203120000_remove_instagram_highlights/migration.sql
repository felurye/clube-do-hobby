-- DropForeignKey
ALTER TABLE "instagram_highlights" DROP CONSTRAINT "instagram_highlights_createdById_fkey";

-- DropTable
DROP TABLE "instagram_highlights";

-- DropEnum
DROP TYPE "HighlightKind";
