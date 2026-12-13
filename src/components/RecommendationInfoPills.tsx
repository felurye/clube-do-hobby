import type { Recommendation } from "@prisma/client";
import { instagramUrl, normalizeInstagram } from "@/lib/instagram";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { SERVICE_TYPE_LABELS } from "@/lib/recommendations";
import WhatsAppIcon from "@/components/WhatsAppIcon";

type InfoRow = { label: string; value: string; href?: string; icon?: React.ReactNode };

export default function RecommendationInfoPills({
  recommendation,
  authorName,
}: {
  recommendation: Recommendation;
  authorName?: string;
}) {
  const location = [recommendation.address, recommendation.neighborhood, recommendation.city]
    .filter(Boolean)
    .join(", ");

  const rows = ([
    location && {
      label: "Local",
      value: location,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`,
      icon: <MapPinIcon />,
    },
    recommendation.serviceTypes.length > 0 && {
      label: "Atendimento",
      value: recommendation.serviceTypes.map((type) => SERVICE_TYPE_LABELS[type]).join(", "),
    },
    recommendation.phone && {
      label: recommendation.phoneWhatsapp ? "WhatsApp" : "Telefone",
      value: formatPhone(recommendation.phone) || recommendation.phone,
      href: recommendation.phoneWhatsapp ? whatsappUrl(recommendation.phone) : undefined,
      icon: recommendation.phoneWhatsapp ? <WhatsAppIcon size={16} /> : undefined,
    },
    recommendation.instagram && {
      label: "Instagram",
      value: `@${normalizeInstagram(recommendation.instagram)}`,
      href: instagramUrl(recommendation.instagram) ?? undefined,
    },
    authorName && { label: "Indicado por", value: authorName },
  ] as (InfoRow | false | null | undefined | "")[]).filter((row): row is InfoRow => Boolean(row));

  if (rows.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 border-t border-line pt-4">
      {rows.map((row) => (
        <InfoPill key={row.label} {...row} />
      ))}
    </div>
  );
}

function InfoPill({ label, value, href, icon }: InfoRow) {
  return (
    <span className="rounded-full bg-background px-3.5 py-1.5 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
      <span className="font-semibold text-foreground">{label}:</span>{" "}
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold underline transition-colors hover:text-foreground"
        >
          {icon}
          {value}
        </a>
      ) : (
        value
      )}
    </span>
  );
}

export function StarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-roma-600" aria-hidden="true">
      <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
