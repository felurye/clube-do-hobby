"use client";

import { useState } from "react";

export default function ShareLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  // A tooltip abre para o lado com mais espaço: o ícone fica à esquerda quando o título longo quebra a linha.
  const [openRight, setOpenRight] = useState(false);
  function pickSide(el: HTMLElement) {
    const { left, right } = el.getBoundingClientRect();
    setOpenRight((left + right) / 2 < window.innerWidth / 2);
  }
  const label = copied ? "Link copiado!" : "Copiar link público";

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
    <span
      className="group relative inline-flex"
      onPointerEnter={(e) => pickSide(e.currentTarget)}
      onFocus={(e) => pickSide(e.currentTarget)}
    >
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-line text-foreground transition hover:border-zinc-400 active:scale-[0.95]"
      >
        {copied ? <CheckIcon /> : <ShareIcon />}
      </button>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-full ${openRight ? "left-0" : "right-0"} z-10 mt-2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-paper transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 dark:bg-paper dark:text-ink ${copied ? "opacity-100" : "opacity-0"}`}
      >
        {label}
      </span>
      <span role="status" className="sr-only">
        {copied ? "Link copiado" : ""}
      </span>
    </span>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
