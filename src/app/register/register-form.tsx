"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "./actions";
import Notice from "@/components/Notice";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, null);

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <form
        action={formAction}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border-2 border-ink bg-white p-8 shadow-stamp shadow-roma-400 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <h1 className="text-3xl text-zinc-900 dark:text-zinc-50">
          Criar conta
        </h1>

        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Nome
          <input
            name="name"
            defaultValue={state?.name}
            type="text"
            required
            maxLength={100}
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          E-mail
          <input
            name="email"
            defaultValue={state?.email}
            type="email"
            required
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
          Senha
          <input
            name="password"
            type="password"
            required
            minLength={8}
            className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
          />
        </label>

        {state?.error && <Notice tone="error">{state.error}</Notice>}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.97] disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {pending ? "Criando conta..." : "Criar conta"}
        </button>

        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium underline transition-colors hover:text-foreground dark:hover:text-paper">
            Entrar
          </Link>
        </p>
      </form>
    </div>
  );
}
