"use client";

// El negocio del visitante: lo que escribe y elige en «Un día con tu web».
// Es uno para toda la web, así el nombre que se pone al amanecer sale después
// en el buscador, en la llamada y en la noche, y en las fichas de servicio.
// Se guarda en la pestaña (sessionStorage) y no se envía a ningún sitio.

import { useSyncExternalStore } from "react";

export const SECTORS = ["food", "health", "shop", "office", "stay"] as const;
export const LOOKS = ["calm", "bold", "classic"] as const;
export type Sector = (typeof SECTORS)[number];
export type Look = (typeof LOOKS)[number];
export type Guest = { name: string; sector: Sector; look: Look };

export const NAME_MAX = 28;
const KEY = "aterna:guest";
const INITIAL: Guest = { name: "", sector: "food", look: "calm" };

let guest: Guest | null = null;
const listeners = new Set<() => void>();

function read(): Guest {
  if (guest) return guest;
  guest = INITIAL;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Partial<Guest> | null;
    if (saved) {
      guest = {
        name: typeof saved.name === "string" ? saved.name.slice(0, NAME_MAX) : "",
        sector: SECTORS.find((s) => s === saved.sector) ?? INITIAL.sector,
        look: LOOKS.find((l) => l === saved.look) ?? INITIAL.look,
      };
    }
  } catch {}
  return guest;
}

export function setGuest(change: Partial<Guest>) {
  guest = { ...read(), ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(guest));
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useGuest = () => useSyncExternalStore(subscribe, read, () => INITIAL);
