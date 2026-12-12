"use client";

import { useActionState, useState } from "react";
import { createReportAction } from "@/app/moderacao/denuncias/actions";

export default function ReportButton({
  targetType,
  targetId,
}: {
  targetType: "RECOMMENDATION" | "COMMENT";
  targetId: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createReportAction, null);

  if (state && "success" in state) {
    return <p className="text-xs text-zinc-600 dark:text-zinc-400">Denúncia enviada, obrigado.</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-9 items-center text-xs font-semibold text-zinc-600 underline transition-colors hover:text-foreground dark:text-zinc-400 dark:hover:text-paper"
      >
        Denunciar
      </button>
    );
  }

  return (
    <form action={formAction} className="mt-1 flex flex-col gap-2">
      <input type="hidden" name="targetType" value={targetType} readOnly />
      <input type="hidden" name="targetId" value={targetId} readOnly />
      <textarea
        name="reason"
        required
        rows={2}
        maxLength={500}
        placeholder="Por que isso deveria ser removido?"
        className="rounded-xl border-2 border-line bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-zinc-400"
      />
      {state?.error && <p className="text-xs text-red-600 dark:text-red-400">{state.error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full border-2 border-red-400 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 active:scale-[0.97] disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950"
        >
          {pending ? "Enviando..." : "Enviar denúncia"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-2 py-2 text-xs font-semibold text-zinc-600 transition hover:text-foreground active:scale-[0.97] dark:text-zinc-400 dark:hover:text-paper"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
