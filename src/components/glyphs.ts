// Iconos de las listas fijas de la web, en el mismo orden que sus textos en
// dict.ts (igual en los dos idiomas). Cada uno dibuja la frase clave de su
// punto con el vocabulario de Trace.tsx: filamento, puntos y nodo. Las
// ilustraciones de «En qué creemos» van aparte, en BeliefArt.tsx.

import { glyph, ring } from "./Trace";

// En qué creemos (/estudio) -------------------------------------------------

// «Primero la auditoría»: la lupa sobre la línea rota; el nodo es la rotura.
const AUDIT_A = "M4 26 H40";
const AUDIT_B = "M50 26 H92";
const AUDIT_LENS = ring(45, 24, 8.5);
const AUDIT_HANDLE = "M51 30 L58 37";
const AUDIT_PAGE = ["M4 9 H30", "M4 14 H22", "M66 9 H92", "M74 14 H92"];

// «Ninguna cifra inventada»: tres barras con su valor real; sobre la del
// medio, la cifra inflada, apenas un trazo apagado.
const BARS = ["M20 36 V24 H30 V36", "M43 36 V14 H53 V36", "M66 36 V20 H76 V36"];
const BAR_GHOST = "M43 14 V3 H53 V14";

// «El movimiento con motivo»: la curva de la marca con sus tiradores y,
// abajo, el recorrido que sigue.
const EASE = "M8 33 C24 5 40 5 88 5";
const EASE_HANDLES = "M8 33 L24 5 M88 5 L40 5";
const EASE_TRACK = "M8 38 H88";

export const BELIEF_GLYPHS = [
  glyph(
    [
      { d: AUDIT_A, dur: 1 },
      { d: AUDIT_B, delay: 0.4, dur: 1.2 },
      ...AUDIT_PAGE.map((d, k) => ({ d, delay: 0.6 + k * 0.1, dur: 0.4, faint: true })),
      { d: AUDIT_LENS, delay: 1.4, dur: 0.8 },
      { d: AUDIT_HANDLE, delay: 2, dur: 0.3 },
    ],
    [
      { x: 16, y: 26, delay: 1 },
      { x: 66, y: 26, delay: 1.4 },
      { x: 82, y: 26, delay: 1.5 },
    ],
    { x: 45, y: 26, delay: 2.2 },
    {
      dur: 4.8,
      pulses: [
        { d: AUDIT_A, from: 0, to: 0.3, len: 0.3 },
        { d: AUDIT_LENS, from: 0.34, to: 0.66, len: 0.18 },
      ],
      beats: [
        { target: 0, at: 0.14 },
        { target: "node", at: 0.32 },
      ],
    },
  ),
  glyph(
    [
      { d: "M8 36 H88", dur: 1, faint: true },
      ...BARS.map((d, k) => ({ d, delay: 0.5 + k * 0.2, dur: 1 })),
      { d: BAR_GHOST, delay: 1.8, dur: 0.6, faint: true },
    ],
    [
      { x: 25, y: 24, delay: 1.5 },
      { x: 71, y: 20, delay: 1.9 },
    ],
    { x: 48, y: 14, delay: 1.7 },
    {
      dur: 4.6,
      pulses: BARS.map((d, k) => ({ d, from: k * 0.1, to: k * 0.1 + 0.4, len: 0.2 })),
      beats: [
        { target: 0, at: 0.24 },
        { target: "node", at: 0.34 },
        { target: 1, at: 0.44 },
      ],
    },
  ),
  glyph(
    [
      { d: EASE_HANDLES, dur: 0.8, faint: true },
      { d: EASE, delay: 0.4, dur: 1.6 },
      { d: EASE_TRACK, delay: 0.8, dur: 1, faint: true },
    ],
    [
      { x: 24, y: 5, delay: 0.8 },
      { x: 40, y: 5, delay: 0.9 },
    ],
    { x: 88, y: 5, delay: 2 },
    {
      dur: 4.4,
      pulses: [
        { d: EASE, from: 0, to: 0.6, len: 0.12 },
        { d: EASE_TRACK, from: 0, to: 0.6, len: 0.06 },
      ],
      beats: [{ target: "node", at: 0.62 }],
    },
  ),
];

/** Cierre y /contacto, «Qué pasa después» (finalCta.next). Tres siluetas
 * distintas (sobre, bocadillo, documento) unidas por el mismo hilo, que
 * llega a cada una por la izquierda a media altura: es una sola conversación.
 * El hilo entre iconos y el pulso que lo recorre los dibuja StepWire.ts. */
export const STEP_GLYPHS = [
  // «Nos escribes»: el hilo se pliega en un sobre y el nodo es el sello.
  glyph(
    [
      { d: "M0 20 H48 V32 H88 V8 H48 V20", dur: 1.8 },
      { d: "M48 8 L68 22 L88 8", delay: 1.6, dur: 0.6 },
    ],
    undefined,
    { x: 68, y: 22, delay: 2.1 },
  ),
  // «Te respondemos»: un bocadillo con los tres puntos de «escribiendo»; el
  // último es la respuesta que llega.
  glyph(
    [{ d: "M0 20 H38 L44 16 V12 Q44 6 50 6 H82 Q88 6 88 12 V28 Q88 34 82 34 H50 Q44 34 44 28 V24 L38 20", dur: 1.9 }],
    [
      { x: 56, y: 20, delay: 1.9 },
      { x: 66, y: 20, delay: 2.1 },
    ],
    { x: 76, y: 20, delay: 2.3 },
  ),
  // «Lo ponemos por escrito»: una página con la esquina doblada, renglones
  // y el nodo como punto final.
  glyph(
    [
      { d: "M0 20 H54 V37 H82 V11 L75 4 H54 V20", dur: 1.8 },
      { d: "M75 4 V11 H82", delay: 1.5, dur: 0.3, faint: true },
      { d: "M59 17 H77", delay: 1.7, dur: 0.3, faint: true },
      { d: "M59 23 H77", delay: 1.85, dur: 0.3, faint: true },
      { d: "M59 29 H69", delay: 2, dur: 0.25, faint: true },
    ],
    undefined,
    { x: 73, y: 29, delay: 2.2 },
  ),
];

/** Dónde entra el hilo en cada icono de STEP_GLYPHS, dónde está su nodo y por
 * dónde sale (x en el lienzo de 96, todo a media altura salvo el nodo). */
export const STEP_PORTS = [
  { in: 48, node: 68, out: 88 },
  { in: 38, node: 76, out: 88 },
  { in: 54, node: 73, out: 82 },
];
