-- Telefone: só dígitos, sem o código do país (+55); a máscara é aplicada na tela.
UPDATE "indicacoes"
SET "phone" = NULLIF(regexp_replace("phone", '\D', '', 'g'), '')
WHERE "phone" IS NOT NULL;

UPDATE "indicacoes"
SET "phone" = substr("phone", 3)
WHERE "phone" LIKE '55%' AND length("phone") IN (12, 13);

-- Instagram: nome de usuário em minúsculas, sem "@" e sem a URL do perfil.
UPDATE "indicacoes"
SET "instagram" = NULLIF(lower(regexp_replace(regexp_replace(regexp_replace(btrim("instagram"),
  '^(https?://)?(www\.)?instagram\.com/', '', 'i'), '^@', ''), '[/?#].*$', '')), '')
WHERE "instagram" IS NOT NULL;

-- Cidade: "Fortaleza, CE" vira "Fortaleza", como na lista do formulário.
UPDATE "indicacoes"
SET "city" = 'Fortaleza'
WHERE "city" ILIKE 'Fortaleza, CE';
