import type { ServiceSlug } from "@/lib/pricing";

/** Los servicios, en el orden del día. La hora del cielo sigue contando de madrugada: las 03:00 son las 27. */
export const DAY: { slug: ServiceSlug; hour: string; at: number }[] = [
  { slug: "web", hour: "07:00", at: 7 },
  { slug: "seo", hour: "12:00", at: 12 },
  { slug: "asistente-ia", hour: "21:00", at: 21 },
  { slug: "mantenimiento", hour: "03:00", at: 27 },
];

export const momentOf = (slug: ServiceSlug) => DAY.find((d) => d.slug === slug)!;

/** 27,5 → «03:30». */
export function clockText(at: number) {
  const minutes = Math.round(at * 60) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Cuánto del día ha pasado (0 en el primer servicio, 1 en el último), con los cuatro a la misma distancia. */
export function dayProgress(at: number) {
  const last = DAY.length - 1;
  const next = DAY.findIndex((d) => at < d.at);
  if (next === 0) return 0;
  if (next === -1) return 1;
  const a = DAY[next - 1].at;
  return (next - 1 + (at - a) / (DAY[next].at - a)) / last;
}
