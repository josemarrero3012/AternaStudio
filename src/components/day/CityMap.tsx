import type { CSSProperties } from "react";

// El barrio del negocio, de noche. No es ninguna ciudad: las calles están
// dibujadas a mano aquí. El círculo es hasta dónde te encuentran y crece con
// el puesto en el buscador.

const AVENUES = ["M-20 92 C90 118 210 120 430 60", "M-20 318 C120 292 240 300 430 342", "M118 -20 C130 120 124 250 86 430", "M300 -20 C286 120 306 260 344 430", "M-20 214 C120 206 270 206 430 200"];
const STREETS = [
  "M40 -20 C52 120 46 260 10 430",
  "M190 -20 C200 120 204 250 196 430",
  "M246 -20 C240 130 250 260 268 430",
  "M366 -20 C352 120 366 280 410 430",
  "M-20 40 C100 58 240 56 430 8",
  "M-20 150 C120 164 260 160 430 128",
  "M-20 262 C120 250 260 252 430 268",
  "M-20 372 C110 344 250 352 430 398",
  "M196 214 L300 118",
  "M204 206 L112 304",
];
const RIVER = "M-30 398 C60 330 96 360 160 338 C232 312 250 372 320 356 C372 344 392 300 440 296";
const PARKS = ["M206 128 C230 124 262 118 288 114 L294 160 C262 164 232 164 206 164Z", "M52 222 L108 218 C108 232 106 244 104 254 L46 258Z"];
const OTHERS = [
  [78, 118],
  [268, 74],
  [342, 166],
  [140, 286],
  [306, 296],
  [58, 308],
];

export function CityMap({ name, reach }: { name: string; reach: number }) {
  return (
    <div className="map" style={{ "--reach": (0.34 + reach * 0.66).toFixed(3) } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" focusable="false">
        {PARKS.map((d) => (
          <path key={d} d={d} className="map__park" />
        ))}
        <path d={RIVER} className="map__river" />
        {STREETS.map((d) => (
          <path key={d} d={d} className="map__street" />
        ))}
        {AVENUES.map((d) => (
          <path key={d} d={d} className="map__avenue" />
        ))}
        {OTHERS.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5.5" className="map__other" />
        ))}
      </svg>
      <span className="map__reach" />
      <span className="map__pin">
        <span className="map__name">{name}</span>
      </span>
    </div>
  );
}
