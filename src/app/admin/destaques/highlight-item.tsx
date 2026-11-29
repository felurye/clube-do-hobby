"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { InstagramHighlight } from "@prisma/client";
import { removeHighlightAction, updateHighlightAction } from "./actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

const fieldClass =
  "rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400";

export default function HighlightItem({ highlight }: { highlight: InstagramHighlight }) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(updateHighlightAction, null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state?.error) {
      setEditing(false);
    }
    wasPending.current = pending;
  }, [pending, state]);

  if (editing) {
    return (
      <li className="rounded-lg border border-zinc-200 p-4 text-sm dark:border-zinc-800">
        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={highlight.id} />

          <label className="flex flex-col gap-1 text-zinc-700 dark:text-zinc-300">
            Link do post do Instagram
            <input
              name="url"
              type="url"
              required
              defaultValue={highlight.url}
              className={fieldClass}
            />
          </label>

          <label className="flex flex-col gap-1 text-zinc-700 dark:text-zinc-300">
            Tipo
            <select name="kind" defaultValue={highlight.kind} className={fieldClass}>
              <option value="POST">Post (galeria da home)</option>
              <option value="EVENT">Evento (secao de eventos)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-zinc-700 dark:text-zinc-300">
            Legenda (opcional)
            <input
              name="caption"
              type="text"
              defaultValue={highlight.caption ?? ""}
              className={fieldClass}
            />
          </label>

          {state?.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.97] disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {pending ? "Salvando..." : "Salvar"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex min-h-11 items-center rounded-full border border-zinc-300 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-900/5 active:scale-[0.97] dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-white/10"
            >
              Cancelar
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-sm dark:border-zinc-800">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium text-zinc-900 dark:text-zinc-50">
          {highlight.kind === "EVENT" ? "Evento" : "Post"}
          {highlight.caption ? ` - ${highlight.caption}` : ""}
        </span>
        <a
          href={highlight.url}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-zinc-500 underline dark:text-zinc-400"
        >
          {highlight.url}
        </a>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex min-h-9 items-center px-1 text-zinc-600 underline transition-colors hover:text-foreground active:scale-[0.97] dark:text-zinc-400 dark:hover:text-paper"
        >
          Editar
        </button>
        <form action={removeHighlightAction}>
          <input type="hidden" name="id" value={highlight.id} />
          <ConfirmSubmitButton
            confirmMessage="Remover este destaque da home?"
            className="inline-flex min-h-9 items-center px-1 text-red-600 underline transition-colors hover:text-red-700 active:scale-[0.97] dark:text-red-400 dark:hover:text-red-300"
          >
            Remover
          </ConfirmSubmitButton>
        </form>
      </div>
    </li>
  );
}
