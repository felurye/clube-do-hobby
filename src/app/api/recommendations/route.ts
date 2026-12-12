import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildRecommendationWhere, recommendationCardSelect } from "@/lib/recommendations";
import { hasAtLeastRole } from "@/lib/roles";

/** Usada pela busca ao vivo da listagem: so retorna os campos que os cards precisam. */
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Faça login para ver as indicações." }, { status: 401 });
  }
  if (!hasAtLeastRole(session.user.role, "MEMBER")) {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  const params = request.nextUrl.searchParams;
  const categoryId = params.get("categoria")?.trim() || undefined;
  const city = params.get("cidade")?.trim() || undefined;
  const query = params.get("busca")?.trim() || undefined;

  const recommendations = await prisma.recommendation.findMany({
    where: buildRecommendationWhere({ categoryId, city, query }),
    select: recommendationCardSelect,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ recommendations });
}
