import Image from "next/image";

const EVENT_PHOTOS = [
  "/events/1.jpeg",
  "/events/2.jpeg",
  "/events/3.jpg",
  "/events/4.jpg",
  "/events/5.jpg",
  "/events/6.jpg",
  "/events/7.jpg",
  "/events/8.jpg",
  "/events/9.jpg",
];

/**
 * Fotos estáticas dos encontros do clube, exibidas num carrossel que
 * percorre a seção sozinho (em vez do embed do Instagram, cuja renderização
 * é instável). A lista de fotos é duplicada e a faixa anda metade da sua
 * própria largura, então a volta ao início é imperceptível em qualquer
 * tamanho de tela.
 */
export default function EventsMarquee() {
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
      <div className="flex w-max gap-4 motion-safe:animate-[events-marquee_38s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]">
        {[...EVENT_PHOTOS, ...EVENT_PHOTOS].map((src, index) => (
          <div
            key={`${src}-${index}`}
            aria-hidden={index >= EVENT_PHOTOS.length}
            className="aspect-[4/5] w-[160px] shrink-0 overflow-hidden rounded-[20px] bg-background sm:w-[200px] md:w-[240px]"
          >
            <Image
              src={src}
              alt="Foto de um encontro do Clube do Hobby"
              width={400}
              height={500}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
