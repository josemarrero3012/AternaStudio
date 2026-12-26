import type { Sector } from "@/lib/guest";

// La imagen del boceto: una composición por tipo de negocio, solo con formas
// y con los colores del estilo elegido (--p-*, ver .sketch en day.css).

const ART: Record<Sector, React.ReactNode> = {
  // El plato, la brasa y una rama.
  food: (
    <>
      <circle cx="215" cy="160" r="118" className="a-2" />
      <circle cx="215" cy="160" r="88" className="a-bg" />
      <circle cx="215" cy="160" r="86" className="a-line" />
      <path d="M160 176c16-44 66-62 112-40-10 44-64 70-112 40Z" className="a-acc" />
      <path d="M160 176c34-6 70-18 112-40" className="a-line" />
      <circle cx="196" cy="198" r="13" className="a-ink" />
      <circle cx="226" cy="206" r="8" className="a-acc" />
      <path d="M372 24v110M360 24v40q0 14 12 14t12-14V24M372 134v142" className="a-line a-thick" />
      <path d="M52 24c-20 34-20 84 0 104v148" className="a-line a-thick" />
    </>
  ),
  // Una espalda en movimiento: vértebras sobre una curva.
  health: (
    <>
      <circle cx="290" cy="118" r="92" className="a-2" />
      <path d="M96 300C120 220 250 214 230 128 220 84 250 44 300 34" className="a-line a-wide" />
      {[
        [101, 288, 24],
        [116, 262, 38],
        [140, 241, 54],
        [168, 226, 60],
        [195, 208, 52],
        [217, 184, 36],
        [229, 155, 14],
        [230, 125, -4],
        [233, 96, 10],
        [246, 69, 34],
        [270, 48, 58],
      ].map(([x, y, r], i) => (
        <rect key={i} x={x - 24} y={y - 8} width="48" height="16" rx="8" className={i === 7 ? "a-ink" : "a-acc"} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </>
  ),
  // Tres piezas en un estante.
  shop: (
    <>
      <rect x="0" y="236" width="400" height="64" className="a-2" />
      <path d="M96 236c-44-30-44-92-12-116V84h52v36c32 24 32 86-12 116Z" className="a-acc" />
      <path d="M72 160h76" className="a-line" />
      <path d="M190 236c-22-12-30-52-16-76h72c14 24 6 64-16 76Z" className="a-ink" />
      <path d="M300 236c-26-40-22-88 0-124V44h22v68c22 36 26 84 0 124Z" className="a-2" />
      <path d="M300 236c-26-40-22-88 0-124V44h22v68c22 36 26 84 0 124Z" className="a-line" />
      <path d="M210 160c-6-40 10-66 34-84M210 160c4-30-10-50-26-62" className="a-line" />
      <circle cx="246" cy="72" r="11" className="a-acc" />
      <circle cx="182" cy="94" r="8" className="a-acc" />
    </>
  ),
  // Hojas ordenadas y una cuenta que cuadra.
  office: (
    <>
      <rect x="170" y="36" width="176" height="232" className="a-2" transform="rotate(7 258 152)" />
      <rect x="110" y="40" width="176" height="232" className="a-bg" />
      <rect x="110" y="40" width="176" height="232" className="a-line" />
      <path d="M134 82h70M134 112h128M134 136h128M134 160h92" className="a-line" />
      <rect x="134" y="196" width="22" height="50" className="a-2" />
      <rect x="168" y="182" width="22" height="64" className="a-ink" />
      <rect x="202" y="206" width="22" height="40" className="a-2" />
      <rect x="236" y="176" width="22" height="70" className="a-acc" />
      <circle cx="330" cy="232" r="34" className="a-acc" />
      <path d="m315 233 11 11 20-24" className="a-check" />
    </>
  ),
  // La ventana, las colinas y la luna.
  stay: (
    <>
      <path d="M100 300V130a100 100 0 0 1 200 0v170Z" className="a-2" />
      <clipPath id="stay-window">
        <path d="M100 300V130a100 100 0 0 1 200 0v170Z" />
      </clipPath>
      <g clipPath="url(#stay-window)">
        <circle cx="236" cy="104" r="26" className="a-acc" />
        <path d="M60 236c60-60 110-54 170-14s100 10 120-6v120H60Z" className="a-acc" />
        <path d="M60 272c70-34 130-30 180-8s80 10 110 0v60H60Z" className="a-ink" />
      </g>
      <path d="M100 300V130a100 100 0 0 1 200 0v170M200 30v270M100 170h200" className="a-line a-thick" />
    </>
  ),
};

export function SiteArt({ sector }: { sector: Sector }) {
  return (
    <svg className="sketch__art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="300" className="a-ground" />
      {ART[sector]}
    </svg>
  );
}
