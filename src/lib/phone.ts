export const WHATSAPP_MESSAGE = "Olá! Encontrei sua indicação pelo Clube do Hobby.";

/** Só os dígitos (DDD + número), no máximo 11, que é como o telefone fica salvo. */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 11);
}

/**
 * Máscara brasileira: (85) 98765-4321 ou (85) 3456-7890.
 * Também funciona com o número pela metade, para mascarar enquanto a pessoa digita.
 */
export function formatPhone(value: string): string {
  const d = phoneDigits(value);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  const local = d.slice(2);
  const split = d.length === 11 ? 5 : 4;
  return local.length <= split
    ? `(${d.slice(0, 2)}) ${local}`
    : `(${d.slice(0, 2)}) ${local.slice(0, split)}-${local.slice(split)}`;
}

export function isValidPhone(digits: string): boolean {
  return /^\d{10,11}$/.test(digits);
}

export function whatsappUrl(digits: string): string {
  return `https://wa.me/55${digits}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
}
