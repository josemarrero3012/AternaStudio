"use client";

// La portada, en su propio módulo: el recorrido de partículas (Journey y
// lib/tree) y las secciones de la portada solo los descarga quien entra en
// ella, no el resto de páginas.

import { useI18n } from "@/lib/i18n";
import { Journey } from "./Journey";
import { Day } from "./day/Day";
import { Approach, Cases, StudioStatement } from "./homeSections";
import { FinalCTA } from "./sections";

// La portada abre con el recorrido (Journey: el árbol de Aterna en
// partículas) y cuenta quiénes somos, todavía de noche. Después amanece: los
// cuatro servicios son los momentos de un día (day/Day). De vuelta en la
// noche, cómo trabajamos, y el contacto, con el amanecer siguiente. Los casos
// solo salen cuando hay alguno real: tres huecos «Pendiente» en la portada
// restaban más de lo que contaban.
export function HomeContent() {
  const { t, locale } = useI18n();
  const withCases = t.cases.items.some((item) => !item.pending);
  return (
    <>
      {/* Por idioma: el recorrido guarda sus palabras al montar. */}
      <Journey key={locale} />
      <StudioStatement />
      <Day />
      {withCases ? <Cases /> : null}
      <Approach />
      <FinalCTA />
    </>
  );
}

