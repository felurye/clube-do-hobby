"use server";

import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { recommendationSchema } from "@/lib/validation";
import { isModeratorOrAbove } from "@/lib/roles";
import { findPossibleDuplicate } from "@/lib/duplicates";

export type UpdateRecommendationState =
  | { status: "error"; message: string }
  | { status: "duplicate"; duplicateId: string; duplicateTitle: string }
  | null;

export async function updateRecommendationAction(
  _prevState: UpdateRecommendationState,
  formData: FormData,
): Promise<UpdateRecommendationState> {
  const session = await auth();
  if (!session?.user) {
    return { status: "error", message: "Você precisa estar logado." };
  }

  const id = String(formData.get("id") ?? "");
  const existing = await prisma.recommendation.findUnique({ where: { id } });
  if (!existing) notFound();

  const canEdit = session.user.id === existing.authorId || isModeratorOrAbove(session.user.role);
  if (!canEdit) {
    return { status: "error", message: "Você não tem permissão para editar essa indicação." };
  }

  const parsed = recommendationSchema.safeParse({
    title: formData.get("title"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    address: formData.get("address"),
    neighborhood: formData.get("neighborhood"),
    city: formData.get("city"),
    phone: formData.get("phone"),
    phoneWhatsapp: formData.get("phoneWhatsapp") === "on",
    instagram: formData.get("instagram"),
    serviceTypes: formData.getAll("serviceTypes"),
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const confirmedDuplicate = formData.get("confirmedDuplicate") === "true";

  if (!confirmedDuplicate) {
    const duplicate = await findPossibleDuplicate(parsed.data, id);
    if (duplicate) {
      return { status: "duplicate", duplicateId: duplicate.id, duplicateTitle: duplicate.title };
    }
  }

  await prisma.recommendation.update({ where: { id }, data: parsed.data });

  revalidatePath("/indicacoes");
  revalidatePath(`/indicacoes/${id}`);
  redirect(`/indicacoes/${id}`);
}
