import type { Prisma, ServiceType } from "@prisma/client";

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  IN_PERSON: "Presencial",
  REMOTE: "Remoto",
  HOME_VISIT: "A domicílio",
};

export function buildRecommendationWhere({
  categoryId,
  city,
  query,
}: {
  categoryId?: string;
  city?: string;
  query?: string;
}): Prisma.RecommendationWhereInput {
  const where: Prisma.RecommendationWhereInput = {};
  if (categoryId) where.categoryId = categoryId;
  if (city) where.city = { contains: city, mode: "insensitive" };
  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { comments: { some: { body: { contains: query, mode: "insensitive" } } } },
    ];
  }
  return where;
}

export const recommendationCardSelect = {
  id: true,
  title: true,
  categoryId: true,
  category: { select: { name: true } },
  neighborhood: true,
  city: true,
  reviews: { select: { stars: true, recommend: true } },
} satisfies Prisma.RecommendationSelect;

export type RecommendationCardData = Prisma.RecommendationGetPayload<{ select: typeof recommendationCardSelect }>;
