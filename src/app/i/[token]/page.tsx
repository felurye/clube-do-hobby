import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getCategoryBandClass } from "@/lib/categoryColor";
import { Flower } from "@/components/Logo";
import RecommendationInfoPills, { StarIcon } from "@/components/RecommendationInfoPills";

// Página pública (fora do matcher do proxy): sem nome de quem indicou; comentários só com o primeiro nome.
const getRecommendation = cache((shareToken: string) =>
  prisma.recommendation.findUnique({
    where: { shareToken },
    include: {
      category: true,
      reviews: { select: { stars: true, recommend: true } },
      comments: {
        select: { id: true, body: true, author: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  }),
);

export async function generateMetadata({ params }: PageProps<"/i/[token]">): Promise<Metadata> {
  const { token } = await params;
  const recommendation = await getRecommendation(token);
  return {
    title: recommendation
      ? `${recommendation.title} | Indicação do Clube do Hobby`
      : "Indicação | Clube do Hobby",
    description: recommendation?.description.slice(0, 160),
    robots: { index: false },
  };
}

export default async function SharedRecommendationPage({ params }: PageProps<"/i/[token]">) {
  const { token } = await params;
  const [recommendation, session, categoryIds] = await Promise.all([
    getRecommendation(token),
    auth(),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true } }).then((cats) =>
      cats.map((c) => c.id),
    ),
  ]);

  if (!recommendation) notFound();
  // Membro logado vê a página interna, com avaliação e comentários.
  if (session?.user) redirect(`/indicacoes/${recommendation.id}`);

  const reviewCount = recommendation.reviews.length;
  const avgStars = reviewCount
    ? recommendation.reviews.reduce((sum, r) => sum + r.stars, 0) / reviewCount
    : null;
  const recommendCount = recommendation.reviews.filter((r) => r.recommend).length;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-7 px-6 py-10 sm:py-14">
      <div className="flex items-center gap-3">
        <Flower className="h-9 w-9 shrink-0 text-bombom-400" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-bombom-700 dark:text-bombom-300">
            Indicação do Clube do Hobby
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Recomendada e avaliada por membros da comunidade.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[28px] bg-surface">
        <div className={`h-3 ${getCategoryBandClass(categoryIds, recommendation.categoryId)}`} />
        <div className="flex flex-col gap-4 p-6 sm:p-8">
          <span className="w-fit rounded-full bg-background px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-zinc-700 dark:text-zinc-300">
            {recommendation.category.name}
          </span>
          <h1 className="font-display text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold leading-[1.1] text-foreground">
            {recommendation.title}
          </h1>

          {avgStars !== null ? (
            <p className="inline-flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <StarIcon />
                <strong>{avgStars.toFixed(1)}</strong> · {reviewCount}{" "}
                {reviewCount === 1 ? "avaliação" : "avaliações"} de membros
              </span>
              <span>
                {recommendCount}/{reviewCount} recomendam
              </span>
            </p>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Ainda sem avaliações</p>
          )}

          <p className="whitespace-pre-wrap text-base text-zinc-700 dark:text-zinc-300">
            {recommendation.description}
          </p>

          <RecommendationInfoPills recommendation={recommendation} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-extrabold text-foreground">
          Comentários ({recommendation.comments.length})
        </h2>
        <ul className="flex flex-col gap-3">
          {recommendation.comments.map((comment) => {
            const firstName = comment.author.name.trim().split(/\s+/)[0];
            return (
              <li key={comment.id} className="flex flex-col gap-2 rounded-[18px] bg-surface p-4">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bombom font-display text-sm font-extrabold text-ink"
                  >
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                  <p className="font-bold text-foreground">{firstName}</p>
                </div>
                <p className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">{comment.body}</p>
              </li>
            );
          })}
          {recommendation.comments.length === 0 && (
            <li className="rounded-[18px] bg-background p-5 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              Nenhum comentário ainda.
            </li>
          )}
        </ul>
      </div>

      <div className="flex flex-col gap-4 rounded-[22px] bg-oliveira p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-7 dark:bg-zinc-900">
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-extrabold">Conhece o Clube do Hobby?</p>
          <p className="text-sm opacity-90">
            Uma comunidade que indica profissionais, lugares e empresas avaliados pelos próprios membros.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-full bg-bombom-400 px-5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5"
          >
            Quero fazer parte
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-full border-2 border-paper px-5 text-sm font-bold transition hover:bg-paper hover:text-ink"
          >
            Entrar
          </Link>
        </div>
      </div>
    </div>
  );
}
