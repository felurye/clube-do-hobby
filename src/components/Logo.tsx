import Image from "next/image";
import logo from "../../public/brand/logo-site.png";
import logoRosa from "../../public/brand/logo-site-rosa.png";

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

/**
 * Logo oficial (public/brand/logo-oficial*.PNG, recortado em logo-site*.png).
 * No tema escuro usa a versão com contorno rosa, para as letras pretas não sumirem no fundo.
 * O tamanho vem de uma classe de altura (ex: "h-12").
 */
export default function Logo({ className = "h-12" }: { className?: string }) {
  return (
    <>
      <Image src={logo} alt="Clube do Hobby" loading="eager" className={`w-auto dark:hidden ${className}`} />
      <Image src={logoRosa} alt="Clube do Hobby" loading="eager" className={`hidden w-auto dark:block ${className}`} />
    </>
  );
}
