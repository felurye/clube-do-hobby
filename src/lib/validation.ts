import { z } from "zod";
import { isValidInstagram, normalizeInstagram } from "./instagram";
import { isValidPhone, phoneDigits } from "./phone";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome."),
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  password: z.string().min(8, "A senha precisa ter no mínimo 8 caracteres."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

const optionalText = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((value) => (value ? value : undefined));

export const recommendationSchema = z.object({
  title: z.string().trim().min(2, "Informe um nome.").max(120),
  categoryId: z.string().min(1, "Escolha uma categoria."),
  description: z.string().trim().min(10, "Descreva em poucas palavras o que é essa indicação.").max(2000),
  address: optionalText,
  neighborhood: optionalText,
  city: optionalText,
  // Salvo só com dígitos; a máscara é só de tela.
  phone: optionalText
    .transform((value) => (value ? phoneDigits(value) || undefined : undefined))
    .refine((value) => !value || isValidPhone(value), "Informe o telefone com DDD, ex: (85) 98765-4321."),
  phoneWhatsapp: z.boolean(),
  // Salvo em minúsculas e sem "@".
  instagram: optionalText
    .transform((value) => (value ? normalizeInstagram(value) || undefined : undefined))
    .refine(
      (value) => !value || isValidInstagram(value),
      "Instagram inválido: use só letras, números, ponto e sublinhado (até 30), sem o @.",
    ),
  serviceTypes: z.array(z.enum(["REMOTE", "IN_PERSON", "HOME_VISIT"])),
}).transform((data) => ({ ...data, phoneWhatsapp: data.phoneWhatsapp && Boolean(data.phone) }));

export type RecommendationInput = z.infer<typeof recommendationSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Informe um nome para a categoria.").max(60),
});

export const reviewSchema = z.object({
  stars: z.coerce.number().int().min(1, "Escolha de 1 a 5 estrelas.").max(5, "Escolha de 1 a 5 estrelas."),
  recommend: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Escreva um comentário.").max(1000),
});

export const reportSchema = z.object({
  reason: z.string().trim().min(5, "Explique em poucas palavras o motivo.").max(500),
});
