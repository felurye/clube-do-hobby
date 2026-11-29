import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { addHighlightAction } from "./actions";
import HighlightItem from "./highlight-item";

export const metadata: Metadata = {
  title: "Destaques do Instagram | Clube do Hobby",
};

export default async function DestaquesAdminPage() {
  const highlights = await prisma.instagramHighlight.findMany({
    orderBy: [{ kind: "asc" }, { position: "asc" }],
  });

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
      <h1 className="text-3xl text-zinc-900 dark:text-zinc-50">
        Destaques do Instagram na home
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Cole o link de um post ou evento do Instagram para exibir na home. O site so mostra o que for colado aqui.
      </p>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Use o link permanente do post (<code className="text-xs">instagram.com/p/...</code> ou{" "}
        <code className="text-xs">/reel/...</code>), copiado em instagram.com pelo navegador. O link de
        &quot;Compartilhar&quot; do app (<code className="text-xs">instagram.com/share/...</code>) não funciona no
        embed.
      </p>

      <form
        action={addHighlightAction}
        className="mt-6 flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
      >
        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Link do post do Instagram
          <input
            name="url"
            type="url"
            required
            placeholder="https://www.instagram.com/p/..."
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Tipo
          <select
            name="kind"
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          >
            <option value="POST">Post (galeria da home)</option>
            <option value="EVENT">Evento (secao de eventos)</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Legenda (opcional)
          <input
            name="caption"
            type="text"
            placeholder="Ex: Encontro de maio"
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          />
        </label>

        <button
          type="submit"
          className="mt-1 inline-flex min-h-11 items-center self-start rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.97] dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Adicionar
        </button>
      </form>

      <ul className="mt-8 flex flex-col gap-3">
        {highlights.map((highlight) => (
          <HighlightItem key={highlight.id} highlight={highlight} />
        ))}
        {highlights.length === 0 && (
          <li className="text-sm text-zinc-500 dark:text-zinc-400">Nenhum destaque cadastrado ainda.</li>
        )}
      </ul>
    </div>
  );
}
