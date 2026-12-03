import { put, del } from "@vercel/blob";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

// Assinaturas reais (magic bytes) dos formatos aceitos. O content-type que o
// navegador manda em `file.type` e so uma etiqueta que quem monta a request
// escolhe - nao garante nada sobre o conteudo real do arquivo. Conferir os
// primeiros bytes evita que um arquivo disfarcado (ex: HTML/SVG com script,
// marcado como "image/png") seja aceito e fique hospedado publicamente.
const SIGNATURES: { mime: string; extension: string; bytes: number[] }[] = [
  { mime: "image/jpeg", extension: "jpg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "image/png", extension: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: "image/gif", extension: "gif", bytes: [0x47, 0x49, 0x46, 0x38] },
];

export class ImageUploadError extends Error {}

function detectImageType(header: Uint8Array): { mime: string; extension: string } | null {
  for (const signature of SIGNATURES) {
    if (signature.bytes.every((byte, index) => header[index] === byte)) {
      return { mime: signature.mime, extension: signature.extension };
    }
  }
  // WEBP: "RIFF" + 4 bytes de tamanho + "WEBP"
  if (
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50
  ) {
    return { mime: "image/webp", extension: "webp" };
  }
  return null;
}

export async function uploadImage(file: File, folder: string) {
  if (file.size > MAX_SIZE_BYTES) {
    throw new ImageUploadError("Imagem maior que 5MB.");
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const detected = detectImageType(header);
  if (!detected) {
    throw new ImageUploadError("Formato de imagem nao suportado. Use JPEG, PNG, WEBP ou GIF.");
  }

  const pathname = `${folder}/${crypto.randomUUID()}.${detected.extension}`;

  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: false,
    contentType: detected.mime,
  });

  return blob;
}

export async function deleteImage(url: string) {
  await del(url);
}
