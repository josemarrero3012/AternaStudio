import type { ReactNode } from "react";
import type { Sector } from "@/lib/guest";

// Iconos de las demos: trazo de 1,5 en un lienzo de 24, como las flechas.

function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg className="demo-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const SECTOR: Record<Sector, ReactNode> = {
  food: <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2.6-3-6s1.4-5 3-5v11Z" />,
  health: <path d="M12 20.5S3.5 15.6 3.5 9.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.5 1.8c0 6.2-8.5 11.1-8.5 11.1ZM7.5 12h2.2l1.4-2.6 2 4.6 1.3-2h2.1" />,
  shop: <path d="M5 8h14l-1 12.5H6L5 8ZM8.8 10.5V7a3.2 3.2 0 0 1 6.4 0v3.5" />,
  office: <path d="M3.5 8h17v11.5h-17V8ZM8.5 8V5.2h7V8M3.5 12.8c5 2.4 12 2.4 17 0M12 13v2" />,
  stay: <path d="M3.5 11 12 4l8.5 7M6 9.4V20h12V9.4M10 20v-5.5a2 2 0 0 1 4 0V20" />,
};

export const SectorIcon = ({ sector }: { sector: Sector }) => <Icon>{SECTOR[sector]}</Icon>;

/** Las cinco tareas de la noche, en el orden de day.care.log. */
const CARE: ReactNode[] = [
  // La copia, guardada.
  <path key="copy" d="M12 3.5c4.4 0 8 1.4 8 3.2s-3.6 3.2-8 3.2-8-1.4-8-3.2 3.6-3.2 8-3.2ZM4 6.7v5.2c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V6.7M4 11.9v5.2c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2v-5.2" />,
  // La actualización, probada.
  <path key="shield" d="M12 3.2 19.5 6v5.6c0 4.4-3 7.6-7.5 9.2-4.5-1.6-7.5-4.8-7.5-9.2V6L12 3.2ZM8.8 12l2.3 2.3 4.2-4.6" />,
  // La web responde.
  <path key="pulse" d="M3 12.5h4l2.2-6 4 12 2.4-6H21" />,
  // La imagen, aligerada.
  <path key="image" d="M4 5h16v14H4V5ZM4 16l4.5-4.5 4 4 2.5-2.5 5 4.6M15.6 9.2h.01" />,
  // Amanece.
  <path key="sun" d="M3 18.5h18M6.5 18.5a5.5 5.5 0 0 1 11 0M12 5v4M5 9.5l2.2 2M19 9.5l-2.2 2" />,
];

export const CareIcon = ({ step }: { step: number }) => <Icon size={20}>{CARE[step % CARE.length]}</Icon>;

export const SearchIcon = () => (
  <Icon size={20}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </Icon>
);

export const LockIcon = () => (
  <Icon size={12}>
    <path d="M6 11h12v9H6v-9ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
  </Icon>
);
