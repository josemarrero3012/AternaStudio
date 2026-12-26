import type { ServiceSlug } from "@/lib/pricing";

/** Los servicios, en el orden del día, con su hora y su cielo (styles/day.css). */
export const DAY: { slug: ServiceSlug; hour: string; sky: "dawn" | "noon" | "dusk" | "night" }[] = [
  { slug: "web", hour: "07:00", sky: "dawn" },
  { slug: "seo", hour: "12:00", sky: "noon" },
  { slug: "asistente-ia", hour: "21:00", sky: "dusk" },
  { slug: "mantenimiento", hour: "03:00", sky: "night" },
];

export const momentOf = (slug: ServiceSlug) => DAY.find((d) => d.slug === slug)!;

/** Los cielos claros: sobre ellos la cabecera y el cursor pasan a tinta. */
export const LIGHT_SKY = '[data-sky="dawn"], [data-sky="noon"]';
