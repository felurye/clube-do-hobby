"use server";

import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rateLimit";
import { signIn } from "@/auth";

export type RegisterResult = { error: string } | never;

export async function registerAction(
  _prevState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!checkRateLimit(`register:${ip}`, 5, 60_000)) {
    return { error: "Muitas tentativas. Aguarde um minuto e tente de novo." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados invalidos." };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Ja existe uma conta com esse e-mail." };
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
      return { error: "Ja existe uma conta com esse e-mail." };
    }
    throw error;
  }

  await signIn("credentials", { email, password, redirectTo: "/" });
  return null;
}
