"use client";

import { useState } from "react";
import type { ServiceType } from "@prisma/client";
import { CITIES, NEIGHBORHOODS_BY_CITY, OTHER_OPTION } from "@/lib/locations";
import { formatPhone, phoneDigits } from "@/lib/phone";
import { sanitizeInstagramInput } from "@/lib/instagram";
import { SERVICE_TYPE_LABELS } from "@/lib/recommendations";

export type LocationContactValues = {
  address: string;
  city: string;
  neighborhood: string;
  phone: string;
  phoneWhatsapp: boolean;
  instagram: string;
  serviceTypes: ServiceType[];
};

export const emptyLocationContact: LocationContactValues = {
  address: "",
  city: "",
  neighborhood: "",
  phone: "",
  phoneWhatsapp: false,
  instagram: "",
  serviceTypes: [],
};

const labelClass = "flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300";
const inputClass =
  "rounded-md border border-line bg-surface px-3 py-2.5 text-foreground outline-none transition-colors focus:border-zinc-400 disabled:opacity-60";
const hintClass = "text-xs text-zinc-500 dark:text-zinc-400";

/** Valor salvo -> opção do select: o que não está na lista vira "Outro" com o texto preenchido. */
function splitChoice(value: string, options: string[]) {
  if (!value) return { choice: "", other: "" };
  return options.includes(value) ? { choice: value, other: "" } : { choice: OTHER_OPTION, other: value };
}

export default function LocationContactFields({ initial }: { initial: LocationContactValues }) {
  const initialCity = splitChoice(initial.city, CITIES);
  const [cityChoice, setCityChoice] = useState(initialCity.choice);
  const [cityOther, setCityOther] = useState(initialCity.other);

  const neighborhoods = NEIGHBORHOODS_BY_CITY[cityChoice] ?? [];
  const initialNeighborhood = splitChoice(initial.neighborhood, neighborhoods);
  const [neighborhoodChoice, setNeighborhoodChoice] = useState(initialNeighborhood.choice);
  const [neighborhoodOther, setNeighborhoodOther] = useState(initialNeighborhood.other);

  const [address, setAddress] = useState(initial.address);
  const [phone, setPhone] = useState(formatPhone(initial.phone));
  const [phoneWhatsapp, setPhoneWhatsapp] = useState(initial.phoneWhatsapp);
  const [instagram, setInstagram] = useState(initial.instagram);
  const [serviceTypes, setServiceTypes] = useState(initial.serviceTypes);

  const city = cityChoice === OTHER_OPTION ? cityOther : cityChoice;
  // Cidade sem lista de bairros (ou "Outro"): o bairro é digitado direto.
  const freeNeighborhood = cityChoice === OTHER_OPTION || (cityChoice !== "" && neighborhoods.length === 0);
  const neighborhood =
    freeNeighborhood || neighborhoodChoice === OTHER_OPTION ? neighborhoodOther : neighborhoodChoice;
  const hasPhone = phoneDigits(phone).length > 0;

  function changeCity(value: string) {
    setCityChoice(value);
    setNeighborhoodChoice("");
    setNeighborhoodOther("");
  }

  function toggleServiceType(type: ServiceType) {
    setServiceTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <>
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="neighborhood" value={neighborhood} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>
            Cidade
            <select value={cityChoice} onChange={(e) => changeCity(e.target.value)} className={inputClass}>
              <option value="">Selecione...</option>
              {CITIES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value={OTHER_OPTION}>Outra cidade</option>
            </select>
          </label>
          {cityChoice === OTHER_OPTION && (
            <label className={labelClass}>
              <span>
                Qual cidade? <span aria-hidden="true" className="text-red-700 dark:text-red-400">*</span>
              </span>
              <input
                type="text"
                required
                maxLength={200}
                value={cityOther}
                onChange={(e) => setCityOther(e.target.value)}
                className={inputClass}
              />
            </label>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {freeNeighborhood ? (
            <label className={labelClass}>
              Bairro
              <input
                type="text"
                maxLength={200}
                value={neighborhoodOther}
                onChange={(e) => setNeighborhoodOther(e.target.value)}
                className={inputClass}
              />
            </label>
          ) : (
            <>
              <label className={labelClass}>
                Bairro
                <select
                  value={neighborhoodChoice}
                  onChange={(e) => setNeighborhoodChoice(e.target.value)}
                  disabled={!cityChoice}
                  className={inputClass}
                >
                  <option value="">{cityChoice ? "Selecione..." : "Escolha a cidade primeiro"}</option>
                  {neighborhoods.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                  <option value={OTHER_OPTION}>Outro bairro</option>
                </select>
              </label>
              {neighborhoodChoice === OTHER_OPTION && (
                <label className={labelClass}>
                  <span>
                Qual bairro? <span aria-hidden="true" className="text-red-700 dark:text-red-400">*</span>
              </span>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={neighborhoodOther}
                    onChange={(e) => setNeighborhoodOther(e.target.value)}
                    className={inputClass}
                  />
                </label>
              )}
            </>
          )}
        </div>
      </div>

      <label className={labelClass}>
        Endereço
        <span className={hintClass}>Rua e número, com complemento se tiver.</span>
        <input
          name="address"
          type="text"
          maxLength={200}
          autoComplete="street-address"
          placeholder="Ex: Rua Barão de Aratanha, 1200, sala 3"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className={inputClass}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm text-zinc-700 dark:text-zinc-300">
          Tipo de atendimento <span className={hintClass}>(opcional, pode marcar mais de um)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SERVICE_TYPE_LABELS) as ServiceType[]).map((type) => (
            <label
              key={type}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-line px-4 text-sm font-semibold text-foreground transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 dark:has-[:checked]:border-paper dark:has-[:checked]:bg-paper dark:has-[:checked]:text-ink"
            >
              <input
                type="checkbox"
                name="serviceTypes"
                value={type}
                checked={serviceTypes.includes(type)}
                onChange={() => toggleServiceType(type)}
                className="sr-only"
              />
              {SERVICE_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>
            Telefone
            <span className={hintClass}>Com DDD, só os números.</span>
            <input
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="(85) 98765-4321"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              className={inputClass}
            />
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              name="phoneWhatsapp"
              checked={hasPhone && phoneWhatsapp}
              disabled={!hasPhone}
              onChange={(e) => setPhoneWhatsapp(e.target.checked)}
              className="h-5 w-5 accent-ink dark:accent-paper"
            />
            Esse número tem WhatsApp
          </label>
        </div>

        <label className={labelClass}>
          Instagram
          <span className={hintClass}>Só o nome de usuário, sem o @.</span>
          <span className="flex items-center rounded-md border border-line bg-surface transition-colors focus-within:border-zinc-400">
            <span aria-hidden="true" className="pl-3 text-zinc-500">
              @
            </span>
            <input
              name="instagram"
              type="text"
              maxLength={30}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="usuario"
              value={instagram}
              onChange={(e) => setInstagram(sanitizeInstagramInput(e.target.value))}
              className="w-full bg-transparent py-2.5 pl-1 pr-3 text-foreground outline-none"
            />
          </span>
        </label>
      </div>
    </>
  );
}
