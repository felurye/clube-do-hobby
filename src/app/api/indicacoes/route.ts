import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildIndicacaoWhere, indicacaoCardSelect } from "@/lib/indicacoes";
import { hasAtLeastRole } from "@/lib/roles";

/** Usada pela busca ao vivo da listagem: so retorna os campos que os cards precisam. */
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Faca login para ver as indicacoes." }, { status: 401 });
  }
  if (!hasAtLeastRole(session.user.role, "MEMBER")) {
    return NextResponse.json({ error: "Sem permissao." }, { status: 403 });
  }

  const params = request.nextUrl.searchParams;
  const categoryId = params.get("categoria")?.trim() || undefined;
  const city = params.get("cidade")?.trim() || undefined;
  const query = params.get("busca")?.trim() || undefined;

  const indicacoes = await prisma.indicacao.findMany({
    where: buildIndicacaoWhere({ categoryId, city, query }),
    select: indicacaoCardSelect,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ indicacoes });
}
