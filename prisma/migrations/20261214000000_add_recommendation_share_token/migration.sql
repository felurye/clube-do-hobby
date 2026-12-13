-- O banco gera o token (inclusive para as indicações existentes), assim o código antigo continua inserindo sem quebrar.
ALTER TABLE "recommendations" ADD COLUMN "shareToken" TEXT NOT NULL DEFAULT (gen_random_uuid())::text;
CREATE UNIQUE INDEX "recommendations_shareToken_key" ON "recommendations"("shareToken");
