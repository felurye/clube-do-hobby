-- Acentua os nomes das categorias iniciais (o slug não muda).
UPDATE "categories" SET "name" = 'Saúde' WHERE "slug" = 'saude' AND "name" = 'Saude';
UPDATE "categories" SET "name" = 'Alimentação' WHERE "slug" = 'alimentacao' AND "name" = 'Alimentacao';
UPDATE "categories" SET "name" = 'Serviços domésticos' WHERE "slug" = 'servicos-domesticos' AND "name" = 'Servicos domesticos';
UPDATE "categories" SET "name" = 'Beleza e estética' WHERE "slug" = 'beleza-e-estetica' AND "name" = 'Beleza e estetica';
UPDATE "categories" SET "name" = 'Educação' WHERE "slug" = 'educacao' AND "name" = 'Educacao';
