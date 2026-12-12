import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { buildRecommendationWhere, recommendationCardSelect } from "@/lib/recommendations";
import RecommendationsExplorer from "./recommendations-explorer";

export const metadata: Metadata = {
  title: "Indicações | Clube do Hobby",
};

export default async function RecommendationsPage({
  searchParams,
}: PageProps<"/indicacoes">) {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const categoryId = typeof params.categoria === "string" ? params.categoria : undefined;
  const city = typeof params.cidade === "string" ? params.cidade.trim() : "";
  const query = typeof params.busca === "string" ? params.busca.trim() : "";

  const [recommendations, categories] = await Promise.all([
    prisma.recommendation.findMany({
      where: buildRecommendationWhere({ categoryId, city: city || undefined, query: query || undefined }),
      select: recommendationCardSelect,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const categoryIds = categories.map((category) => category.id);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-7 px-6 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {session?.user && (
            <p className="mb-1.5 text-sm font-semibold uppercase tracking-[0.08em] text-roma-700 dark:text-roma-300">
              Olá, {session.user.name}
            </p>
          )}
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-black leading-[1.05] text-foreground">
            Indicações
          </h1>
        </div>
        <Link
          href="/indicacoes/nova"
          className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-roma-400 px-5.5 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nova indicação
        </Link>
      </div>

      <RecommendationsExplorer
        initialRecommendations={recommendations}
        categories={categories}
        categoryIds={categoryIds}
        initialQuery={query}
        initialCity={city}
        initialCategoryId={categoryId}
      />
    </div>
  );
}
