// Regras de nome de usuário do Instagram: até 30 caracteres, só letras, números, ponto e
// sublinhado, sem começar ou terminar com ponto e sem dois pontos seguidos.
const USERNAME = /^(?!\.)(?!.*\.\.)(?!.*\.$)[a-z0-9._]{1,30}$/;

/** Converte "@Usuario", "usuario" ou a URL do perfil no nome de usuário em minúsculas. */
export function normalizeInstagram(value: string): string {
  return value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "")
    .toLowerCase();
}

/** Filtro do campo enquanto a pessoa digita: tira "@" e qualquer caractere que o Instagram não aceita. */
export function sanitizeInstagramInput(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 30);
}

export function isValidInstagram(handle: string): boolean {
  return USERNAME.test(handle);
}

/** Link do perfil; só sai link para nome de usuário válido, então o texto nunca leva a outro site. */
export function instagramUrl(value: string): string | null {
  const handle = normalizeInstagram(value);
  return isValidInstagram(handle) ? `https://www.instagram.com/${handle}/` : null;
}
