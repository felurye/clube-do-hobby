import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { isModeratorOrAbove } from "@/lib/roles";
import EditRecommendationForm from "./edit-form";

export const metadata: Metadata = {
  title: "Editar indicação | Clube do Hobby",
};

export default async function EditRecommendationPage({ params }: PageProps<"/indicacoes/[id]/editar">) {
  const { id } = await params;
  const [recommendation, categories, session] = await Promise.all([
    prisma.recommendation.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    auth(),
  ]);

  if (!recommendation) notFound();

  const canEdit =
    session?.user?.id === recommendation.authorId || isModeratorOrAbove(session?.user?.role);
  if (!canEdit) redirect(`/indicacoes/${id}`);

  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-6 py-10">
      <h1 className="text-3xl text-zinc-900 dark:text-zinc-50">Editar indicação</h1>
      <EditRecommendationForm recommendation={recommendation} categories={categories} />
    </div>
  );
}
