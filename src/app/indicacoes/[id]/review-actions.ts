"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema, commentSchema } from "@/lib/validation";

export type ReviewState = { error: string } | { ok: true } | null;

export async function submitReviewAction(
  _prevState: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Você precisa estar logado." };
  }

  const recommendationId = String(formData.get("recommendationId") ?? "");
  const recommendation = await prisma.recommendation.findUnique({ where: { id: recommendationId } });
  if (!recommendation) return { error: "Indicação não encontrada." };

  const parsed = reviewSchema.safeParse({
    stars: formData.get("stars"),
    recommend: formData.get("recommend"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.review.upsert({
    where: { recommendationId_authorId: { recommendationId, authorId: session.user.id } },
    create: { recommendationId, authorId: session.user.id, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath(`/indicacoes/${recommendationId}`);
  revalidatePath("/indicacoes");
  return { ok: true };
}

export type CommentState = { error: string } | null;

export async function createCommentAction(
  _prevState: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Você precisa estar logado." };
  }

  const recommendationId = String(formData.get("recommendationId") ?? "");
  const recommendation = await prisma.recommendation.findUnique({
    where: { id: recommendationId },
    select: { id: true },
  });
  if (!recommendation) return { error: "Indicação não encontrada." };

  const parsed = commentSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.comment.create({
    data: { recommendationId, authorId: session.user.id, body: parsed.data.body },
  });

  revalidatePath(`/indicacoes/${recommendationId}`);
  return null;
}
