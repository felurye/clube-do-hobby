"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { updateRecommendationAction } from "./actions";
import LocationContactFields from "../../location-contact-fields";
import type { Category, Recommendation } from "@prisma/client";

export default function EditRecommendationForm({
  recommendation,
  categories,
}: {
  recommendation: Recommendation;
  categories: Category[];
}) {
  const [state, formAction, pending] = useActionState(updateRecommendationAction, null);
  const [fields, setFields] = useState({
    title: recommendation.title,
    categoryId: recommendation.categoryId,
    description: recommendation.description,
  });

  function setField<K extends keyof typeof fields>(key: K, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form
      action={formAction}
      className="mt-6 flex flex-col gap-4 rounded-xl border border-line p-6"
    >
      <p className="text-xs text-zinc-500 dark:text-zinc-400">Campos com * são obrigatórios.</p>

      <input type="hidden" name="id" defaultValue={recommendation.id} />

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        <span>
          Nome <span aria-hidden="true" className="text-red-700 dark:text-red-400">*</span>
        </span>
        <input
          name="title"
          type="text"
          required
          maxLength={120}
          value={fields.title}
          onChange={(e) => setField("title", e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        <span>
          Categoria <span aria-hidden="true" className="text-red-700 dark:text-red-400">*</span>
        </span>
        <select
          name="categoryId"
          required
          value={fields.categoryId}
          onChange={(e) => setField("categoryId", e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        <span>
          Descrição <span aria-hidden="true" className="text-red-700 dark:text-red-400">*</span>
        </span>
        <textarea
          name="description"
          required
          rows={4}
          maxLength={2000}
          value={fields.description}
          onChange={(e) => setField("description", e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400"
        />
      </label>

      <LocationContactFields
        initial={{
          address: recommendation.address ?? "",
          city: recommendation.city ?? "",
          neighborhood: recommendation.neighborhood ?? "",
          phone: recommendation.phone ?? "",
          phoneWhatsapp: recommendation.phoneWhatsapp,
          instagram: recommendation.instagram ?? "",
          serviceTypes: recommendation.serviceTypes,
        }}
      />

      {state?.status === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.message}</p>
      )}

      {state?.status === "duplicate" && (
        <div className="flex flex-col gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          <p>
            Já existe uma indicação parecida:{" "}
            <Link
              href={`/indicacoes/${state.duplicateId}`}
              target="_blank"
              className="font-medium underline"
            >
              {state.duplicateTitle}
            </Link>
            . Confira se não é a mesma antes de continuar.
          </p>
          <button
            type="submit"
            name="confirmedDuplicate"
            value="true"
            className="self-start rounded-md border border-amber-400 px-3 py-2.5 font-medium transition hover:bg-amber-100 active:scale-[0.97] dark:hover:bg-amber-900"
          >
            Não é a mesma, salvar assim mesmo
          </button>
        </div>
      )}

      <button
        type="submit"
        name="confirmedDuplicate"
        value="false"
        disabled={pending}
        className="mt-2 inline-flex min-h-11 items-center self-start rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.97] disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Salvando..." : "Salvar alterações"}
      </button>
    </form>
  );
}
