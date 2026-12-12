"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModeratorOrAbove } from "@/lib/roles";
import { reportSchema } from "@/lib/validation";

export type ReportState = { error: string } | { success: true } | null;

export async function createReportAction(
  _prevState: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Você precisa estar logado." };
  }

  const targetType = formData.get("targetType") === "COMMENT" ? "COMMENT" : "RECOMMENDATION";
  const targetId = String(formData.get("targetId") ?? "");

  const targetExists = targetId
    ? targetType === "RECOMMENDATION"
      ? await prisma.recommendation.findUnique({ where: { id: targetId }, select: { id: true } })
      : await prisma.comment.findUnique({ where: { id: targetId }, select: { id: true } })
    : null;
  if (!targetExists) {
    return { error: "O conteúdo denunciado não existe mais." };
  }

  const recommendationId = targetType === "RECOMMENDATION" ? targetId : undefined;
  const commentId = targetType === "COMMENT" ? targetId : undefined;

  const parsed = reportSchema.safeParse({ reason: formData.get("reason") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.report.create({
    data: {
      targetType,
      recommendationId,
      commentId,
      reason: parsed.data.reason,
      reporterId: session.user.id,
    },
  });

  if (recommendationId) revalidatePath(`/indicacoes/${recommendationId}`);
  revalidatePath("/moderacao/denuncias");
  return { success: true };
}

export async function resolveReportAction(formData: FormData) {
  const session = await auth();
  if (!isModeratorOrAbove(session?.user?.role)) {
    throw new Error("Apenas moderadores e admins podem tratar denúncias.");
  }

  const reportId = String(formData.get("reportId") ?? "");
  const resolution = formData.get("resolution") === "remove" ? "remove" : "dismiss";

  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) return;

  if (resolution === "remove") {
    if (report.recommendationId) {
      await prisma.recommendation.delete({ where: { id: report.recommendationId } });
    } else if (report.commentId) {
      await prisma.comment.delete({ where: { id: report.commentId } });
    }
  } else {
    await prisma.report.update({
      where: { id: reportId },
      data: { status: "DISMISSED", resolvedAt: new Date(), resolvedById: session!.user.id },
    });
  }

  console.info("[moderacao] denuncia resolvida", {
    reportId,
    resolution,
    moderatorId: session!.user.id,
  });

  revalidatePath("/moderacao/denuncias");
  revalidatePath("/indicacoes");
}
