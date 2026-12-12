"use server";

import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rateLimit";
import { redirect } from "next/navigation";

// Devolve nome e e-mail para o formulário não apagar o que a pessoa digitou (a senha não volta).
export type RegisterState = { error: string; name: string; email: string } | null;

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const typed = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`register:${ip}`, 5, 60_000)) {
    return { error: "Muitas tentativas. Aguarde um minuto e tente de novo.", ...typed };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados invalidos.", ...typed };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Ja existe uma conta com esse e-mail.", ...typed };
  }

  const passwordHash = await hashPassword(password);
  try {
    await prisma.user.create({
      data: { name, email, passwordHash },
    });
  } catch (error) {
    // Duas pessoas registrando o mesmo e-mail ao mesmo tempo: ambas passam
    // pelo findUnique antes de qualquer uma criar a conta, entao so o
    // constraint unico do banco pega a segunda tentativa.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ja existe uma conta com esse e-mail.", ...typed };
    }
    console.error("Falha ao criar conta", error);
    return { error: "Nao foi possivel criar sua conta agora. Tente de novo em instantes.", ...typed };
  }

  // Fora do try: redirect() lanca uma excecao propria do Next que nao pode ser capturada.
  redirect("/login?cadastro=ok");
}
