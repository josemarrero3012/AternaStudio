"use client";

// «Un día con tu web» (portada): los cuatro servicios, cada uno a su hora y
// bajo su cielo, del amanecer a la madrugada. Los cielos se tocan en el mismo
// color, así que al bajar pasa el día entero sin cortes (styles/day.css).

import { Link, useI18n } from "@/lib/i18n";
import { ArrowRight } from "../icons";
import { WordReveal } from "../WordReveal";
import { Demo } from "./demos";
import { DAY } from "./sky";

export function Day() {
  const { t } = useI18n();
  const d = t.day;
  const cards = t.servicePages.index.cards;
  return (
    <section id="servicios" aria-labelledby="day-title">
      <header className="day-intro">
        <div className="container">
          <WordReveal as="h2" id="day-title" className="t-hero" text={d.title} />
          <p className="t-lead day-intro__lead">{d.lead}</p>
        </div>
      </header>
      {DAY.map(({ slug, hour, sky }) => {
        const scene = d.scenes[slug];
        const card = cards.find((c) => c.slug === slug)!;
        return (
          <article key={slug} className={`scene scene--${sky}`} data-sky={sky} aria-labelledby={`scene-${sky}`}>
            <span className="scene__orb" aria-hidden="true" />
            <div className="container scene__inner">
              <div className="scene__copy">
                <time className="scene__hour" dateTime={hour}>
                  {hour}
                </time>
                <h3 id={`scene-${sky}`} className="t-title">
                  {scene.title}
                </h3>
                <p className="t-body scene__body">{scene.body}</p>
                <Link href={`/servicios/${slug}`} className="btn-ghost">
                  {card.title}
                  <ArrowRight />
                </Link>
              </div>
              <Demo slug={slug} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
