type FlowerProps = {
  className?: string;
  petals?: number;
};

/** A flor do logo: pétalas arredondadas em volta de um miolo. */
export function Flower({ className, petals = 8 }: FlowerProps) {
  const items = Array.from({ length: petals }, (_, i) => (360 / petals) * i);
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="currentColor">
      {items.map((angle) => (
        <ellipse
          key={angle}
          cx="50"
          cy="27"
          rx="13"
          ry="23"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="27" />
    </svg>
  );
}

type LogoProps = {
  variant?: "inline" | "stacked";
  className?: string;
};

/**
 * Wordmark do Clube do Hobby recriado em código (Fraunces + flor SVG), a partir
 * de public/brand/logo-rosa*.png: flor rosa atrás das letras segurando o "do".
 * Funciona em qualquer fundo e nos temas claro e escuro.
 */
export default function Logo({ variant = "inline", className = "" }: LogoProps) {
  const display = "font-display [font-variation-settings:'SOFT'_100,'WONK'_1]";

  // -z-10 dentro do `isolate` do wrapper: a flor fica atrás das letras, mas não some atrás do fundo.
  const doMark = (position: string, text: string) => (
    <span className={`absolute -z-10 flex items-center justify-center ${position}`} aria-hidden="true">
      <Flower className="absolute inset-0 h-full w-full text-flor" />
      <span className={`relative font-bold leading-none text-white ${text}`}>do</span>
    </span>
  );

  if (variant === "stacked") {
    return (
      <span
        className={`relative isolate inline-flex flex-col items-start leading-[0.85] text-foreground ${display} font-black ${className}`}
      >
        <span>Clube</span>
        <span className="pl-[0.75em]">Hobby</span>
        {doMark("left-[2.45em] top-[-0.05em] h-[1.6em] w-[1.6em]", "text-[0.4em]")}
      </span>
    );
  }

  return (
    <span
      className={`relative isolate inline-flex items-center leading-none text-foreground ${display} font-black ${className}`}
    >
      Clube
      <span className="relative h-[1em] w-[0.95em]">
        {doMark("left-1/2 top-1/2 h-[1.75em] w-[1.75em] -translate-x-1/2 -translate-y-1/2", "text-[0.5em]")}
      </span>
      Hobby
    </span>
  );
}
