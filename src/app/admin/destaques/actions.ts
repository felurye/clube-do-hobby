"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/roles";
import { fetchInstagramThumbnail } from "@/lib/instagram";

async function requireAdmin() {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) {
    throw new Error("Apenas administradores podem gerenciar os destaques.");
  }
  return session!.user.id;
}

function validateHighlightUrl(url: string) {
  if (!url.startsWith("https://www.instagram.com/") && !url.startsWith("https://instagram.com/")) {
    throw new Error("Cole um link valido de um post do Instagram.");
  }

  // Link de compartilhamento (instagram.com/share/XXXX, gerado pelo botao
  // "Compartilhar" do app) nao e o permalink do post: o embed do Instagram
  // nao consegue resolver esse formato e fica com altura zero, invisivel,
  // sem nenhum erro visivel. Precisa do link permanente (instagram.com/p/...
  // ou /reel/...), copiado pela versao web (instagram.com) ou pelo menu "..."
  // do post, nao pelo atalho de compartilhar do celular.
  if (/\/(share)\//.test(url)) {
    throw new Error(
      "Esse e um link de compartilhamento (instagram.com/share/...) e nao aparece no embed. Abra o post em instagram.com no navegador e cole o link da barra de endereco (instagram.com/p/... ou /reel/...).",
    );
  }
}

export async function addHighlightAction(formData: FormData) {
  const userId = await requireAdmin();

  const url = String(formData.get("url") ?? "").trim();
  const kind = String(formData.get("kind") ?? "POST") === "EVENT" ? "EVENT" : "POST";
  const caption = String(formData.get("caption") ?? "").trim() || null;

  validateHighlightUrl(url);

  const [count, thumbnailUrl] = await Promise.all([
    prisma.instagramHighlight.count({ where: { kind } }),
    fetchInstagramThumbnail(url),
  ]);

  await prisma.instagramHighlight.create({
    data: { url, kind, caption, thumbnailUrl, position: count, createdById: userId },
  });

  revalidatePath("/");
  revalidatePath("/admin/destaques");
}

export type HighlightFormState = { error: string } | null;

export async function updateHighlightAction(
  _prevState: HighlightFormState,
  formData: FormData,
): Promise<HighlightFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const url = String(formData.get("url") ?? "").trim();
  const kind = String(formData.get("kind") ?? "POST") === "EVENT" ? "EVENT" : "POST";
  const caption = String(formData.get("caption") ?? "").trim() || null;

  try {
    validateHighlightUrl(url);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Link invalido." };
  }

  const thumbnailUrl = await fetchInstagramThumbnail(url);

  await prisma.instagramHighlight.update({
    where: { id },
    data: { url, kind, caption, thumbnailUrl },
  });

  revalidatePath("/");
  revalidatePath("/admin/destaques");
  return null;
}

export async function removeHighlightAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await prisma.instagramHighlight.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/admin/destaques");
}
