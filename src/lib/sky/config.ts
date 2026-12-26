// El cielo de «Un día con tu web»: todos los números en un sitio.
//
// Un solo paisaje (sierras en la niebla y el árbol de la portada) visto a
// distintas horas. Lo único que cambia es la luz: el fondo no sale nunca de la
// familia de la noche (--night-*), y entre una hora y otra los colores se
// mezclan poco a poco con el scroll. Por eso el texto es claro en toda la web.

/** 0–1 por canal, desde #rrggbb. */
type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

export type Light = {
  /** Lo alto del cielo, la mitad y el horizonte. */
  top: Rgb;
  mid: Rgb;
  low: Rgb;
  /** El sol o la luna, y cuánto resplandor deja alrededor. */
  orb: Rgb;
  glow: number;
  /** Estrellas a la vista, 0 a 1. */
  stars: number;
};

const light = (top: string, mid: string, low: string, orb: string, glow: number, stars: number): Light => ({
  top: rgb(top),
  mid: rgb(mid),
  low: rgb(low),
  orb: rgb(orb),
  glow,
  stars,
});

/** La luz de cada hora. La madrugada sigue contando: las 03:00 son las 27. */
const HOURS: [number, Light][] = [
  [5, light("#13163b", "#1a1b4b", "#43357f", "#d9a8e0", 0.5, 0.75)],
  [7, light("#17194a", "#292764", "#7c5399", "#ffd8cf", 0.95, 0.25)],
  [9.5, light("#1a1e59", "#2a2f7c", "#6d69ba", "#fbeaf0", 0.85, 0.05)],
  [12, light("#1b215f", "#273278", "#5262b8", "#f3f2ff", 0.85, 0)],
  [16.5, light("#1a1e59", "#2c2f7c", "#746bbd", "#fbeaf0", 0.85, 0)],
  [19.5, light("#17194a", "#30275f", "#8a5490", "#ffcfc4", 0.95, 0.12)],
  [21, light("#14163f", "#262055", "#633a80", "#e9a6cc", 0.7, 0.5)],
  [24, light("#0f1133", "#171945", "#34316f", "#dfe3ff", 0.5, 0.95)],
  [27, light("#0e1030", "#161842", "#2d2f6b", "#e4e7ff", 0.55, 1)],
  [29, light("#13163b", "#1a1b4b", "#43357f", "#d9a8e0", 0.5, 0.75)],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function lightAt(hour: number): Light {
  const h = Math.min(HOURS[HOURS.length - 1][0], Math.max(HOURS[0][0], hour));
  const i = Math.max(1, HOURS.findIndex(([at]) => at >= h));
  const [ha, a] = HOURS[i - 1];
  const [hb, b] = HOURS[i];
  const t = (h - ha) / (hb - ha);
  return {
    top: mixRgb(a.top, b.top, t),
    mid: mixRgb(a.mid, b.mid, t),
    low: mixRgb(a.low, b.low, t),
    orb: mixRgb(a.orb, b.orb, t),
    glow: mix(a.glow, b.glow, t),
    stars: mix(a.stars, b.stars, t),
  };
}

/** Altura del horizonte, en alturas de pantalla desde abajo. */
export const HORIZON = 0.2;

const SUNRISE = 5.4;
const SUNSET = 20.9;
const MOONRISE = 20.6;
const MOONSET = 32;

/**
 * Dónde está el astro (x de 0 a 1, y en alturas desde abajo) y su radio. El
 * sol sale por la izquierda, detrás del árbol, y se pone por la derecha; la
 * luna sale cuando el sol ya no está.
 */
export function orbAt(hour: number) {
  const moon = hour > (SUNSET + MOONRISE) / 2 + 0.25;
  const [from, to] = moon ? [MOONRISE, MOONSET] : [SUNRISE, SUNSET];
  const a = Math.min(1, Math.max(0, (hour - from) / (to - from)));
  const lift = Math.sin(a * Math.PI);
  return {
    moon,
    x: moon ? mix(0.16, 0.86, a) : mix(0.13, 0.9, a),
    y: HORIZON - 0.07 + Math.pow(lift, 0.8) * (moon ? 0.62 : 0.6),
    r: moon ? 0.036 : mix(0.088, 0.05, lift),
  };
}

/** Partículas según el ancho: el árbol lejano, las crestas y las estrellas. */
export function skyCounts(width: number) {
  if (width < 640) return { tree: 9000, crest: 3200, stars: 160 };
  if (width < 1024) return { tree: 15000, crest: 5200, stars: 260 };
  return { tree: 24000, crest: 9000, stars: 420 };
}

/** El fondo de la página (--night-0), donde el cielo empieza y acaba. */
export const NIGHT = rgb("#13163b");
