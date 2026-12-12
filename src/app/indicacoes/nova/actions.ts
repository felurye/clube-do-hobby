"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { recommendationSchema } from "@/lib/validation";
import { findPossibleDuplicate } from "@/lib/duplicates";

export type CreateRecommendationState =
  | { status: "error"; message: string }
  | { status: "duplicate"; duplicateId: string; duplicateTitle: string }
  | null;

export async function createRecommendationAction(
  _prevState: CreateRecommendationState,
  formData: FormData,
): Promise<CreateRecommendationState> {
  const session = await auth();
  if (!session?.user) {
    return { status: "error", message: "Você precisa estar logado." };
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
    const duplicate = await findPossibleDuplicate(parsed.data);
    if (duplicate) {
      return { status: "duplicate", duplicateId: duplicate.id, duplicateTitle: duplicate.title };
    }
  }

  const created = await prisma.recommendation.create({
    data: { ...parsed.data, authorId: session.user.id },
  });

  revalidatePath("/indicacoes");
  redirect(`/indicacoes/${created.id}`);
}
