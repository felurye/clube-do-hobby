import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function datasourceUrl() {
  const url = new URL(process.env.CH_STORAGE_DATABASE_URL_POOLED!);
  // O endpoint "pooled" ja e um pooler externo com limite proprio (9 conexoes
  // no plano atual). Sem isso, o client calcula seu pool a partir do numero
  // de CPUs e estoura esse limite sozinho.
  //
  // Em producao, cada funcao serverless sobe seu proprio PrismaClient, entao
  // o limite por instancia precisa ficar baixo para varias instancias
  // concorrentes nao estourarem o limite do pooler. Em dev so existe um
  // processo, e paginas que disparam 2-3 queries em paralelo (Promise.all)
  // somadas ao Fast Refresh ja passam de 3 conexoes simultaneas, o que
  // esgotava o pool e estourava o timeout de 10s quando o banco demorava
  // a acordar (cold start).
  if (!url.searchParams.has("connection_limit")) {
    url.searchParams.set("connection_limit", process.env.NODE_ENV === "production" ? "3" : "9");
  }
  // O pooler as vezes demora mais de 10s (default) pra responder quando o
  // banco estava "dormindo" (cold start do plano gratuito). Sem isso, essa
  // demora de acordar o banco já estoura o timeout do pool antes mesmo de
  // rodar a query, mesmo com conexões livres disponíveis.
  if (!url.searchParams.has("pool_timeout")) {
    url.searchParams.set("pool_timeout", "30");
  }
  return url.toString();
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: datasourceUrl(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
