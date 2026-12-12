"use client";

import { useActionState, useState } from "react";
import { submitReviewAction, type ReviewState } from "./review-actions";
import Notice from "@/components/Notice";

type Review = { stars: number; recommend: boolean };

function Stars({ value, size = "text-xl" }: { value: number; size?: string }) {
  return (
    <span aria-label={`${value} de 5 estrelas`} className={`${size} leading-none`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} aria-hidden="true" className={n <= value ? "text-amber-500" : "text-zinc-300 dark:text-zinc-700"}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function ReviewForm({
  recommendationId,
  existingReview,
}: {
  recommendationId: string;
  existingReview: Review | null;
}) {
  const [editing, setEditing] = useState(existingReview === null);
  // Sem avaliação, nada vem marcado: a pessoa escolhe as estrelas e se recomenda.
  const [stars, setStars] = useState(existingReview?.stars ?? 0);
  const [recommend, setRecommend] = useState<boolean | null>(existingReview?.recommend ?? null);

  const [state, formAction, pending] = useActionState(async (prev: ReviewState, formData: FormData) => {
    const result = await submitReviewAction(prev, formData);
    if (result && "ok" in result) setEditing(false);
    return result;
  }, null);

  const saved = state && "ok" in state;
  const ready = stars > 0 && recommend !== null;

  if (existingReview && !editing) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <p className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-foreground">
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-oliveira text-sm text-paper">
                ✓
              </span>
              Você já avaliou esta indicação
            </p>
            <p className="flex flex-wrap items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <Stars value={existingReview.stars} />
              <span>· {existingReview.recommend ? "Recomenda" : "Não recomenda"}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStars(existingReview.stars);
              setRecommend(existingReview.recommend);
              setEditing(true);
            }}
            className="rounded-full border-2 border-line px-5 py-2.5 text-sm font-bold text-foreground transition hover:border-zinc-400 active:scale-[0.97]"
          >
            Editar avaliação
          </button>
        </div>
        {saved && <Notice tone="success">Avaliação salva. Obrigado por ajudar o clube!</Notice>}
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="recommendationId" value={recommendationId} />
      <input type="hidden" name="stars" value={stars} readOnly />
      <input type="hidden" name="recommend" value={recommend === null ? "" : String(recommend)} readOnly />

      <div className="flex flex-col gap-1">
        <p className="font-display text-lg font-extrabold text-foreground">
          {existingReview ? "Editar sua avaliação" : "Você ainda não avaliou esta indicação"}
        </p>
        {!existingReview && (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Já usou? Conte como foi: sua avaliação ajuda outras pessoas do clube.
          </p>
        )}
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-semibold text-foreground">Quantas estrelas?</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStars(value)}
              aria-label={`${value} estrela${value > 1 ? "s" : ""}`}
              aria-pressed={value === stars}
              className={`flex h-11 w-11 items-center justify-center text-3xl leading-none transition-transform active:scale-90 ${value <= stars ? "text-amber-500" : "text-zinc-300 dark:text-zinc-700"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-foreground">Você recomenda?</legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRecommend(true)}
            aria-pressed={recommend === true}
            className={`rounded-full border-2 px-4 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
              recommend === true
                ? "border-green-600 bg-green-50 text-green-700 dark:border-green-500 dark:bg-green-950 dark:text-green-400"
                : "border-line text-zinc-600 hover:border-zinc-400 dark:text-zinc-400"
            }`}
          >
            Recomendo
          </button>
          <button
            type="button"
            onClick={() => setRecommend(false)}
            aria-pressed={recommend === false}
            className={`rounded-full border-2 px-4 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
              recommend === false
                ? "border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950 dark:text-red-400"
                : "border-line text-zinc-600 hover:border-zinc-400 dark:text-zinc-400"
            }`}
          >
            Não recomendo
          </button>
        </div>
      </fieldset>

      {state && "error" in state && <Notice tone="error">{state.error}</Notice>}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending || !ready}
          className="rounded-full bg-roma-400 px-5 py-2.5 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.97] disabled:translate-y-0 disabled:opacity-50"
        >
          {pending ? "Salvando..." : existingReview ? "Salvar avaliação" : "Enviar avaliação"}
        </button>
        {existingReview && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-sm font-semibold text-zinc-600 underline transition-colors hover:text-foreground dark:text-zinc-400"
          >
            Cancelar
          </button>
        )}
        {!ready && !pending && (
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Escolha as estrelas e se você recomenda.</span>
        )}
      </div>
    </form>
  );
}
