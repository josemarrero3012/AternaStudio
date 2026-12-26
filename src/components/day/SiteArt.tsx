"use client";

import { useId } from "react";
import type { Sector } from "@/lib/guest";

// La imagen del boceto: una escena por tipo de negocio, a la luz de la tarde.
// Los colores son los del estilo elegido (--s0, --s1… en .sketch, day.css) y
// la luz entra siempre por la derecha, así que las sombras caen igual en las
// cinco. Lienzo de 600 × 600; lo importante cabe en el centro, porque cada
// estilo lo recorta a su manera.

type Paint = (id: string) => string;

const Food = ({ g }: { g: Paint }) => (
  <>
    <rect width="600" height="600" fill={g("wall")} />
    {/* El arco, con la tarde fuera. */}
    <path d="M176 452V212a124 124 0 0 1 248 0v240Z" className="s-wd" />
    <clipPath id={g("arch").slice(5, -1)}>
      <path d="M188 452V212a112 112 0 0 1 224 0v240Z" />
    </clipPath>
    <g clipPath={g("arch")}>
      <rect x="180" y="90" width="240" height="370" fill={g("sky")} />
      <circle cx="342" cy="296" r="120" fill={g("halo")} />
      <circle cx="342" cy="296" r="34" className="s-l" />
      <path d="M180 352c44-30 86-28 128-8s76 14 114-10v130H180Z" className="s-o1" opacity=".55" />
      <path d="M180 392c56-22 104-14 150 4s66 8 92-2v70H180Z" className="s-o3" opacity=".7" />
      <path d="M226 398c-11-34-9-70 0-96 9 26 11 62 0 96ZM250 402c-8-24-7-50 0-70 7 20 8 46 0 70Z" className="s-o3" />
    </g>
    <path d="M300 100v352M188 246h224" className="s-line" strokeWidth="5" />
    {/* La luz de la ventana sobre la pared. */}
    <path d="M176 230 40 330v170l136-60Z" className="s-l" opacity=".1" />
    {/* Dos lámparas. */}
    {[92, 508].map((x) => (
      <g key={x}>
        <circle cx={x} cy="176" r="110" fill={g("halo")} opacity=".8" />
        <path d={`M${x} 0v132`} className="s-line" strokeWidth="2.5" />
        <path d={`M${x - 44} 172a44 40 0 0 1 88 0Z`} className="s-o3" />
        <ellipse cx={x} cy="172" rx="44" ry="6" className="s-l" />
      </g>
    ))}
    {/* La mesa. */}
    <path d="M0 444h600v156H0Z" fill={g("floor")} />
    <path d="M0 444h600v5H0Z" className="s-l" opacity=".35" />
    <ellipse cx="262" cy="548" rx="168" ry="22" className="s-o3" opacity=".28" />
    <ellipse cx="282" cy="530" rx="150" ry="34" fill={g("plate")} />
    <ellipse cx="282" cy="527" rx="104" ry="21" className="s-wd" opacity=".45" />
    <path d="M222 526c14-24 54-34 92-20 16 6 22 12 26 20-26 14-88 16-118 0Z" className="s-o2" />
    <path d="M238 518c18-12 46-16 72-8" className="s-line" strokeWidth="2" opacity=".5" />
    <path d="M262 506c-2-18 12-32 34-34-2 20-14 32-34 34Z" className="s-o1" />
    <path d="M288 508c4-16 18-24 36-20-6 14-18 22-36 20Z" className="s-o1" opacity=".8" />
    {/* Botella y copa. */}
    <ellipse cx="438" cy="524" rx="58" ry="9" className="s-o3" opacity=".35" />
    <path d="M424 520V378c0-16 12-18 12-36v-46h24v46c0 18 12 20 12 36v142Z" fill={g("bottle")} />
    <rect x="424" y="420" width="48" height="56" className="s-o2" opacity=".9" />
    <path d="M432 380v132" className="s-hi" strokeWidth="4" opacity=".35" />
    <ellipse cx="524" cy="532" rx="34" ry="6" className="s-o3" opacity=".35" />
    <path d="M494 392h60c4 46-8 76-30 80-22-4-34-34-30-80Z" className="s-l" opacity=".28" />
    <path d="M495 424h58c-2 28-12 45-29 48-17-3-27-20-29-48Z" className="s-o2" opacity=".85" />
    <path d="M524 472v54M504 530h40" className="s-hi" strokeWidth="4" opacity=".7" />
    {/* Una vela. */}
    <circle cx="92" cy="430" r="100" fill={g("halo")} />
    <path d="M78 456h28v62H78Z" className="s-l" opacity=".85" />
    <path d="M92 452c-9-10-6-20 0-32 6 12 9 22 0 32Z" className="s-l" />
    <ellipse cx="92" cy="519" rx="26" ry="6" className="s-o1" />
  </>
);

const Health = ({ g }: { g: Paint }) => (
  <>
    <rect width="600" height="600" fill={g("wall")} />
    <path d="M0 446h600v154H0Z" fill={g("floor")} />
    {/* Un ojo de buey muy grande. */}
    <circle cx="336" cy="214" r="150" className="s-wd" />
    <clipPath id={g("eye").slice(5, -1)}>
      <circle cx="336" cy="214" r="138" />
    </clipPath>
    <g clipPath={g("eye")}>
      <rect x="190" y="70" width="290" height="290" fill={g("sky")} />
      <circle cx="396" cy="236" r="130" fill={g("halo")} />
      <circle cx="396" cy="236" r="32" className="s-l" />
      <path d="M190 290c60-30 110-24 160-4s90 10 130-8v90H190Z" className="s-o1" opacity=".5" />
      <path d="M190 326c70-22 130-8 180 0s70 0 110-6v60H190Z" className="s-o3" opacity=".6" />
    </g>
    <path d="M336 76v276M198 214h276" className="s-line" strokeWidth="4" opacity=".55" />
    {/* La luz que deja en el suelo. */}
    <path d="M206 470h232l-90 130H60Z" className="s-l" opacity=".22" />
    {/* La cortina. */}
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${600 - i * 21} 0c-10 160 6 320 -4 ${486 - i * 3}h-24c8-170-6-330 2-${486 - i * 3}Z`} fill={g("cloth")} opacity={0.95 - i * 0.06} />
    ))}
    {/* La camilla. */}
    <ellipse cx="292" cy="548" rx="200" ry="16" className="s-o3" opacity=".3" />
    <path d="M150 470l-18 78M428 470l18 78M168 470l14 78M410 470l-14 78" className="s-line" strokeWidth="7" />
    <rect x="112" y="428" width="354" height="44" rx="22" fill={g("bottle")} />
    <rect x="112" y="428" width="354" height="14" rx="7" className="s-l" opacity=".3" />
    <rect x="122" y="396" width="104" height="36" rx="18" className="s-o2" />
    <path d="M140 402c20-6 48-6 68 0" className="s-hi" strokeWidth="4" opacity=".5" />
    <path d="M356 432c0-22 10-26 30-26h44c18 0 24 8 24 26Z" className="s-l" opacity=".9" />
    <path d="M356 424h98" className="s-line" strokeWidth="2" opacity=".35" />
    {/* Una planta. */}
    <path d="M74 470c-6-90 4-150 24-216M74 440c-18-50-32-80-58-104M76 400c18-34 40-52 70-62" className="s-line" strokeWidth="4" />
    {[
      [98, 250, 62],
      [30, 330, -52],
      [140, 334, 70],
      [66, 292, 8],
      [106, 306, 84],
      [38, 384, -70],
    ].map(([x, y, a]) => (
      <path key={`${x}${y}`} d="M0 26C-20 4-16-26 0-50 16-26 20 4 0 26Z" className="s-o1" transform={`translate(${x} ${y}) rotate(${a})`} />
    ))}
    <path d="M38 462h76l-10 84H48Z" fill={g("plate")} />
  </>
);

const Shop = ({ g }: { g: Paint }) => (
  <>
    <rect width="600" height="600" fill={g("wall")} />
    {/* Tres hornacinas. */}
    {[
      [44, 156],
      [222, 156],
      [400, 156],
    ].map(([x, w], i) => (
      <g key={x}>
        <path d={`M${x} 418V${150 + w / 2 - 30}a${w / 2} ${w / 2} 0 0 1 ${w} 0V418Z`} fill={g("niche")} />
        <path d={`M${x} 418V${150 + w / 2 - 30}a${w / 2} ${w / 2} 0 0 1 ${w} 0V418`} className="s-hi" strokeWidth="2.5" opacity=".5" />
        <circle cx={x + w / 2} cy="196" r="96" fill={g("halo")} opacity={i === 1 ? 1 : 0.6} />
      </g>
    ))}
    <rect y="418" width="600" height="14" className="s-l" opacity=".55" />
    <rect y="432" width="600" height="168" fill={g("floor")} />
    {/* Jarrón con ramas. */}
    <ellipse cx="116" cy="418" rx="56" ry="7" className="s-o3" opacity=".4" />
    <path d="M120 300c-10-60 6-96 38-126M118 300c-4-50-20-80-50-98M119 300c0-60 2-100 10-140" className="s-line" strokeWidth="3" />
    {[
      [158, 174],
      [146, 200],
      [132, 226],
      [68, 202],
      [86, 222],
      [129, 160],
      [122, 190],
      [104, 250],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 3 ? 8 : 11} className={i % 2 ? "s-o2" : "s-l"} />
    ))}
    <path d="M106 418c-42-22-50-74-16-102 8-6 10-12 10-20h42c0 8 2 14 10 20 34 28 26 80-16 102Z" fill={g("bottle")} />
    <path d="M92 332c-14 20-12 46 4 66" className="s-hi" strokeWidth="5" opacity=".4" />
    {/* El del centro, el protagonista. */}
    <ellipse cx="302" cy="418" rx="66" ry="8" className="s-o3" opacity=".4" />
    <path d="M272 418c-30-46-34-104 4-142 10-10 12-22 10-46h28c-2 24 0 36 10 46 38 38 34 96 4 142Z" fill={g("clay")} />
    <path d="M254 340c30 12 62 12 92 0M250 358c34 14 66 14 100 0" className="s-line" strokeWidth="3" opacity=".45" />
    <path d="M276 290c-18 24-20 58-8 92" className="s-hi" strokeWidth="6" opacity=".45" />
    {/* Dos piezas bajas. */}
    <ellipse cx="478" cy="418" rx="60" ry="7" className="s-o3" opacity=".4" />
    <path d="M424 366h108c-2 32-20 52-54 52s-52-20-54-52Z" fill={g("plate")} />
    <ellipse cx="478" cy="366" rx="54" ry="9" className="s-wd" />
    <path d="M446 356c-4-30 4-52 20-70h24c16 18 24 40 20 70Z" fill={g("bottle")} />
    <ellipse cx="478" cy="286" rx="12" ry="3.5" className="s-o3" />
    {/* El mostrador. */}
    <path d="M60 520h196l-10 28H70Z" className="s-o2" />
    <path d="M60 520h196v6H60Z" className="s-l" opacity=".6" />
    <path d="M330 548v-40a14 14 0 0 1 14-14h150a14 14 0 0 1 14 14v40Z" fill={g("clay")} opacity=".9" />
    <path d="M419 494v54" className="s-hi" strokeWidth="8" opacity=".6" />
    <path d="M419 494c-24-30-44-14-2 0 42-14 26-34 2 0Z" className="s-hi" strokeWidth="5" opacity=".7" />
  </>
);

const Office = ({ g }: { g: Paint }) => (
  <>
    <rect width="600" height="600" fill={g("wall")} />
    {/* El ventanal. */}
    <rect x="164" y="60" width="392" height="330" className="s-wd" />
    <clipPath id={g("pane").slice(5, -1)}>
      <rect x="176" y="72" width="368" height="306" />
    </clipPath>
    <g clipPath={g("pane")}>
      <rect x="170" y="66" width="380" height="320" fill={g("sky")} />
      <circle cx="452" cy="252" r="150" fill={g("halo")} />
      <circle cx="452" cy="252" r="34" className="s-l" />
      <path d="M170 300h36v-40h30v26h30v-70h34v84h26v-54h40v40h30v-24h38v44h40v-64h32v64h40v90H170Z" className="s-o1" opacity=".45" />
      <path d="M170 344h50v-34h40v24h36v-44h44v54h50v-30h46v24h40v-40h40v40h40v50H170Z" className="s-o3" opacity=".75" />
      {[
        [190, 326],
        [232, 326],
        [308, 306],
        [324, 306],
        [308, 324],
        [418, 332],
        [500, 316],
        [516, 332],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="7" height="9" className="s-l" />
      ))}
    </g>
    <path d="M298 72v306M422 72v306M176 172h368" className="s-line" strokeWidth="5" />
    {/* El flexo. */}
    <circle cx="112" cy="330" r="150" fill={g("halo")} />
    <path d="M64 462V330l62-74" className="s-line" strokeWidth="7" />
    <path d="M104 236l54 40-52 34c-14-16-16-50-2-74Z" className="s-o2" />
    <path d="M40 462h50" className="s-line" strokeWidth="9" />
    <circle cx="64" cy="330" r="7" className="s-o2" />
    {/* La mesa. */}
    <path d="M0 466h600v134H0Z" fill={g("floor")} />
    <path d="M0 466h600v6H0Z" className="s-l" opacity=".45" />
    {/* El portátil, con la cuenta que cuadra. */}
    <ellipse cx="340" cy="526" rx="170" ry="12" className="s-o3" opacity=".35" />
    <rect x="238" y="344" width="212" height="142" rx="10" className="s-o3" />
    <rect x="247" y="353" width="194" height="124" rx="4" className="s-w" />
    <path d="M262 454V424h20v30ZM292 454v-46h20v46ZM322 454v-36h20v36ZM352 454v-62h20v62Z" className="s-o1" />
    <path d="M382 454v-78h20v78Z" className="s-o2" />
    <path d="M262 372h60M262 384h38" className="s-line" strokeWidth="4" opacity=".6" />
    <path d="M210 486h268l22 28H188Z" fill={g("plate")} />
    {/* Carpetas y taza. */}
    <path d="M20 534h150v14H20ZM30 520h132v14H30Z" className="s-o1" />
    <path d="M26 506h138v14H26Z" className="s-l" opacity=".85" />
    <ellipse cx="546" cy="540" rx="36" ry="7" className="s-o3" opacity=".35" />
    <path d="M520 488h52v32c0 12-8 20-20 20h-12c-12 0-20-8-20-20Z" fill={g("clay")} />
    <path d="M572 496c20-2 20 26 0 26" className="s-line" strokeWidth="5" />
  </>
);

const Stay = ({ g }: { g: Paint }) => (
  <>
    <rect width="600" height="600" fill={g("sky")} />
    <circle cx="430" cy="212" r="210" fill={g("halo")} />
    <circle cx="430" cy="212" r="42" className="s-l" />
    <path d="M0 262c70-46 130-52 206-26s120 34 190 2 140-30 204-4v110H0Z" className="s-o1" opacity=".32" />
    <path d="M0 316c84-48 170-40 240-14s170 30 360-26v110H0Z" className="s-o1" opacity=".55" />
    {/* La loma de la casa. */}
    <path d="M0 396c110-66 250-84 380-50 90 24 150 24 220 8v246H0Z" fill={g("floor")} />
    <path d="M0 396c110-66 250-84 380-50 90 24 150 24 220 8" className="s-hi" strokeWidth="3" opacity=".45" />
    {/* La casa. */}
    <path d="M196 366v-92l70-46 70 46v92Z" fill={g("plate")} />
    <path d="M266 228l70 46v92h-22v-86l-54-36Z" className="s-l" opacity=".35" />
    <path d="M184 282l82-56 82 56-8 10-74-50-74 50Z" className="s-o3" />
    <path d="M336 366v-60h84v60Z" fill={g("plate")} />
    <path d="M330 308l92-1 10 10H330Z" className="s-o3" />
    <path d="M298 230v-30h16v42Z" className="s-o3" />
    {[
      [216, 292],
      [252, 292],
      [288, 292],
      [354, 324],
      [388, 324],
    ].map(([x, y]) => (
      <g key={x}>
        <circle cx={x + 9} cy={y + 12} r="30" fill={g("halo")} opacity=".9" />
        <rect x={x} y={y} width="18" height="24" rx="9" className="s-l" />
      </g>
    ))}
    <path d="M254 366v-26a12 12 0 0 1 24 0v26Z" className="s-l" />
    {/* Cipreses. */}
    {[
      [150, 372, 1],
      [122, 384, 0.78],
      [446, 372, 1.08],
      [476, 374, 0.7],
      [502, 372, 0.9],
    ].map(([x, y, k]) => (
      <path key={x} d="M0 0c-18-46-16-108 0-150 16 42 18 104 0 150Z" className="s-o3" transform={`translate(${x} ${y}) scale(${k})`} />
    ))}
    {/* El camino y los surcos. */}
    <path d="M262 366c-6 44 60 60 40 112-14 38-86 60-112 122h176c10-60 44-84 30-138-12-48-104-52-110-96Z" className="s-l" opacity=".5" />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${420 + i * 30} ${392 + i * 2}c${30 + i * 8} 60 ${40 + i * 12} 130 ${30 + i * 16} 210`} className="s-o2-line" strokeWidth={5 + i} strokeDasharray="2 9" />
    ))}
    {Array.from({ length: 4 }, (_, i) => (
      <path key={i} d={`M${150 - i * 36} ${412 + i * 8}c-${30 + i * 8} 50-${60 + i * 10} 110-${70 + i * 10} 190`} className="s-o2-line" strokeWidth={5 + i} strokeDasharray="2 9" />
    ))}
  </>
);

const SCENES: Record<Sector, (props: { g: Paint }) => React.ReactNode> = { food: Food, health: Health, shop: Shop, office: Office, stay: Stay };

const stop = (offset: number, color: string, opacity = 1) => <stop offset={offset} style={{ stopColor: `var(--${color})`, stopOpacity: opacity }} />;

export function SiteArt({ sector, className = "" }: { sector: Sector; className?: string }) {
  const uid = useId().replace(/[^\w-]/g, "");
  const g: Paint = (id) => `url(#${uid}${id})`;
  const Scene = SCENES[sector];
  const linear = (id: string, vertical: boolean, stops: React.ReactNode) => (
    <linearGradient id={`${uid}${id}`} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      {stops}
    </linearGradient>
  );
  return (
    <svg className={`site-art ${className}`} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        {linear("wall", true, <>{stop(0, "wd")}{stop(0.55, "w")}</>)}
        {linear("sky", true, <>{stop(0, "s0")}{stop(0.75, "s1")}{stop(1, "s1")}</>)}
        {linear("floor", true, <>{stop(0, "f")}{stop(1, "o3")}</>)}
        {linear("niche", false, <>{stop(0, "wd")}{stop(0.7, "w")}</>)}
        {linear("bottle", false, <>{stop(0, "o3")}{stop(0.55, "o1")}{stop(0.9, "o1")}{stop(1, "o2")}</>)}
        {linear("clay", false, <>{stop(0, "o1")}{stop(0.6, "o2")}{stop(1, "l")}</>)}
        {linear("plate", false, <>{stop(0, "wd")}{stop(0.7, "l")}</>)}
        {linear("cloth", false, <>{stop(0, "w")}{stop(0.5, "l")}{stop(1, "wd")}</>)}
        <radialGradient id={`${uid}halo`}>
          {stop(0, "l", 0.62)}
          {stop(0.4, "l", 0.2)}
          {stop(1, "l", 0)}
        </radialGradient>
      </defs>
      <Scene g={g} />
    </svg>
  );
}
