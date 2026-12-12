"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { getCategoryBandClass } from "@/lib/categoryColor";
import type { RecommendationCardData } from "@/lib/recommendations";

type Category = { id: string; name: string };

const inputClass =
  "min-h-[50px] flex-1 min-w-0 border-0 bg-transparent font-sans text-base text-foreground outline-none placeholder:text-zinc-500";
const fieldClass =
  "flex min-h-[50px] flex-1 items-center gap-2.5 rounded-2xl border-2 border-line px-3.5";

/**
 * Busca, filtro de cidade e categorias da listagem de indicações. Tudo client-side:
 * a cada mudança (com debounce), busca so os dados dos cards na API e troca a grade,
 * sem recarregar a pagina. A URL e atualizada via history.replaceState (sem navegar)
 * pra busca continuar compartilhavel/com botao voltar.
 */
export default function RecommendationsExplorer({
  initialRecommendations,
  categories,
  categoryIds,
  initialQuery,
  initialCity,
  initialCategoryId,
}: {
  initialRecommendations: RecommendationCardData[];
  categories: Category[];
  categoryIds: string[];
  initialQuery: string;
  initialCity: string;
  initialCategoryId?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const [isPending, startTransition] = useTransition();
  const skipNextFetch = useRef(true);

  useEffect(() => {
    // No primeiro render os dados ja vieram do servidor com esses mesmos filtros.
    if (skipNextFetch.current) {
      skipNextFetch.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      const qs = new URLSearchParams();
      if (query) qs.set("busca", query);
      if (city) qs.set("cidade", city);
      if (categoryId) qs.set("categoria", categoryId);
      const search = qs.toString();

      window.history.replaceState(null, "", search ? `/indicacoes?${search}` : "/indicacoes");

      fetch(`/api/recommendations${search ? `?${search}` : ""}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((data: { recommendations: RecommendationCardData[] }) => {
          startTransition(() => setRecommendations(data.recommendations ?? []));
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name === "AbortError") return;
          console.error("Falha ao buscar indicações:", error);
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, city, categoryId]);

  const chipHref = (nextCategoryId?: string) => {
    const qs = new URLSearchParams();
    if (query) qs.set("busca", query);
    if (city) qs.set("cidade", city);
    if (nextCategoryId) qs.set("categoria", nextCategoryId);
    const search = qs.toString();
    return search ? `/indicacoes?${search}` : "/indicacoes";
  };

  const chipClass = (active: boolean) =>
    `inline-flex min-h-11 flex-none items-center rounded-full border-2 px-4 text-sm font-bold whitespace-nowrap transition active:scale-[0.97] ${
      active
        ? "border-ink bg-ink text-paper"
        : "border-line text-foreground hover:border-zinc-400"
    }`;

  return (
    <>
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex flex-col gap-3 rounded-[22px] bg-surface p-4.5 sm:flex-row sm:flex-wrap"
      >
        <label className={`${fieldClass} basis-full sm:basis-64 sm:flex-[2]`}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="shrink-0 text-zinc-600 dark:text-zinc-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <span className="sr-only">Buscar</span>
          <input
            name="busca"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome, descrição ou comentário"
            className={inputClass}
          />
        </label>

        <label className={`${fieldClass} basis-full sm:basis-48 sm:flex-1`}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            className="shrink-0 text-zinc-600 dark:text-zinc-400"
            aria-hidden="true"
          >
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span className="sr-only">Bairro ou cidade</span>
          <input
            name="cidade"
            type="text"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Bairro ou cidade"
            className={inputClass}
          />
        </label>

        <div className="flex basis-full flex-wrap gap-2 sm:flex-1 sm:basis-full sm:flex-nowrap sm:overflow-x-auto">
          <Link
            href={chipHref()}
            onClick={(event) => {
              event.preventDefault();
              setCategoryId(undefined);
            }}
            className={chipClass(!categoryId)}
          >
            Todas
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={chipHref(category.id)}
              onClick={(event) => {
                event.preventDefault();
                setCategoryId(category.id);
              }}
              className={chipClass(categoryId === category.id)}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </form>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {isPending
          ? "Buscando..."
          : recommendations.length === 1
            ? "1 indicação"
            : `${recommendations.length} indicações`}
      </p>

      <div
        className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5"
        aria-busy={isPending}
      >
        {recommendations.map((recommendation) => {
          const reviewCount = recommendation.reviews.length;
          const avgStars = reviewCount
            ? recommendation.reviews.reduce((sum, r) => sum + r.stars, 0) / reviewCount
            : null;
          const recommendCount = recommendation.reviews.filter((r) => r.recommend).length;
          const recommended = reviewCount > 0 && recommendCount * 2 >= reviewCount;

          return (
            <Link
              key={recommendation.id}
              href={`/indicacoes/${recommendation.id}`}
              className="flex flex-col overflow-hidden rounded-[22px] bg-surface transition hover:-translate-y-0.5 hover:shadow-stamp active:scale-[0.99] dark:hover:shadow-none dark:hover:ring-2 dark:hover:ring-roma-400"
            >
              <div className={`h-2.5 ${getCategoryBandClass(categoryIds, recommendation.categoryId)}`} />
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-zinc-700 dark:text-zinc-300">
                    {recommendation.category.name}
                  </span>
                  {recommended && (
                    <span className="shrink-0 rounded-full bg-oliveira px-2.5 py-1 text-xs font-bold text-paper">
                      Recomendam
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-extrabold leading-[1.15] text-foreground">
                  {recommendation.title}
                </h2>
                <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                  {avgStars !== null ? (
                    <>
                      <StarIcon />
                      <strong>{avgStars.toFixed(1)}</strong> · {reviewCount}{" "}
                      {reviewCount === 1 ? "avaliação" : "avaliações"}
                    </>
                  ) : (
                    <span className="text-zinc-500 dark:text-zinc-400">Ainda sem avaliações</span>
                  )}
                </div>
                {(recommendation.neighborhood || recommendation.city) && (
                  <p className="mt-auto text-sm text-zinc-600 dark:text-zinc-400">
                    {[recommendation.neighborhood, recommendation.city].filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {recommendations.length === 0 && (
        <div className="rounded-[22px] bg-background p-10 text-center text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          Nenhuma indicação encontrada com esses filtros.
        </div>
      )}
    </>
  );
}

function StarIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-roma-600"
      aria-hidden="true"
    >
      <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
    </svg>
  );
}
