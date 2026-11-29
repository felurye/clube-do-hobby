"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    instgrm?: {
      Embeds: { process: () => void };
    };
  }
}

export default function InstagramEmbed({
  url,
  caption,
  thumbnailUrl,
}: {
  url: string;
  caption?: string | null;
  thumbnailUrl?: string | null;
}) {
  // A oEmbed do Instagram sempre traz a capa (1a foto) do post. Preferimos essa
  // imagem estatica ao widget interativo para nao deixar a pessoa arrastar
  // entre as fotos de um post com varias.
  if (thumbnailUrl) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full w-[160px] flex-col gap-2 transition active:scale-[0.99]"
      >
        <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-background transition group-hover:-translate-y-0.5 group-hover:shadow-stamp dark:group-hover:shadow-none dark:group-hover:ring-2 dark:group-hover:ring-roma-400">
          {/* eslint-disable-next-line @next/next/no-img-element -- domínio do CDN do Instagram varia, não dá pra fixar em next/image */}
          <img
            src={thumbnailUrl}
            alt={caption || "Post do Instagram"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        {caption && (
          <p className="flex min-w-0 items-center gap-1 text-sm font-bold text-foreground">
            <span className="truncate">{caption}</span>
            <ArrowIcon />
          </p>
        )}
      </a>
    );
  }

  return <LiveEmbed url={url} caption={caption} />;
}

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function LiveEmbed({ url, caption }: { url: string; caption?: string | null }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.instagram.com/embed.js"]',
    );

    function process() {
      window.instgrm?.Embeds.process();
    }

    if (existingScript) {
      process();
    } else {
      const script = document.createElement("script");
      script.src = "https://www.instagram.com/embed.js";
      script.async = true;
      script.onload = process;
      document.body.appendChild(script);
    }
  }, [url]);

  return (
    <div ref={containerRef} className="w-[320px]">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={url}
        data-instgrm-version="14"
        style={{ width: "100%", margin: 0 }}
      >
        <a href={url} target="_blank" rel="noopener noreferrer">
          {caption || "Ver no Instagram"}
        </a>
      </blockquote>
    </div>
  );
}
