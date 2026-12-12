import type { Prisma, ServiceType } from "@prisma/client";

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  PRESENCIAL: "Presencial",
  REMOTO: "Remoto",
  DOMICILIO: "A domicílio",
};

export function buildIndicacaoWhere({
  categoryId,
  city,
  query,
}: {
  categoryId?: string;
  city?: string;
  query?: string;
}): Prisma.IndicacaoWhereInput {
  const where: Prisma.IndicacaoWhereInput = {};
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

export const indicacaoCardSelect = {
  id: true,
  title: true,
  categoryId: true,
  category: { select: { name: true } },
  neighborhood: true,
  city: true,
  reviews: { select: { stars: true, recommend: true } },
} satisfies Prisma.IndicacaoSelect;

export type IndicacaoCardData = Prisma.IndicacaoGetPayload<{ select: typeof indicacaoCardSelect }>;
