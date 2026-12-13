"use client";

import { useState } from "react";

export default function ShareLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = new URL(path, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem permissão de clipboard (ex.: http fora de localhost): mostra o link para copiar à mão.
      window.prompt("Copie o link da indicação:", url);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="inline-flex min-h-9 items-center rounded-full border-2 border-line px-4 text-sm font-bold text-foreground transition hover:border-zinc-400 active:scale-[0.97]"
    >
      {copied ? "Link copiado ✓" : "Copiar link público"}
    </button>
  );
}
