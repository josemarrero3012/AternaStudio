"use client";

// «Un día con tu web» (portada): los cuatro servicios, cada uno a su hora,
// delante de un mismo paisaje (Sky). Al bajar, el reloj corre, el sol cruza
// detrás del árbol y la luz cambia sin cortes; cada escena se detiene en su
// hora. En ordenador el reloj se queda fijo y hace de índice; en móvil, cada
// escena lleva su hora encima.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useI18n } from "@/lib/i18n";
import { ArrowRight } from "../icons";
import { WordReveal } from "../WordReveal";
import { Demo } from "./demos";
import { Sky } from "./Sky";
import { clockText, DAY, dayProgress } from "./sky";

const DAWN = 5.2;
const TREE = { x: 0.215, base: 0.065, height: 0.4 };

export function Day() {
  const { t } = useI18n();
  const d = t.day;
  const cards = t.servicePages.index.cards;
  const dial = useRef<HTMLDivElement>(null);
  // Hasta dónde bajan los textos fijos: el árbol y el sol se quedan debajo.
  const [clear, setClear] = useState(520);
  const tree = useMemo(() => ({ ...TREE, clear }), [clear]);

  // Directo al DOM: cambia en cada fotograma mientras se baja.
  const onHour = useCallback((at: number) => {
    const el = dial.current;
    const digits = el?.querySelector(".dial__clock");
    if (!el || !digits) return;
    const text = clockText(Math.max(DAY[0].at, at));
    if (digits.textContent !== text) Array.from(text).forEach((c, i) => (digits.children[i].textContent = c));
    el.style.setProperty("--day", dayProgress(at).toFixed(4));
    el.querySelectorAll<HTMLElement>(".dial__stop").forEach((stop, i) => {
      stop.dataset.past = String(at >= DAY[i].at - 0.05);
      stop.dataset.now = String(Math.abs(at - DAY[i].at) < 0.05);
    });
  }, []);

  // Al acabar una escena, su texto sube hacia el reloj, que está fijo: se apaga
  // justo antes de llegar a él.
  useEffect(() => {
    const copies = Array.from(dial.current?.parentElement?.querySelectorAll<HTMLElement>(".scene__copy") ?? []);
    let raf = 0;
    const paint = () => {
      raf = 0;
      for (const copy of copies) {
        const style = getComputedStyle(copy);
        const over = style.position === "sticky" ? parseFloat(style.top) - copy.getBoundingClientRect().top : 0;
        copy.style.setProperty("--copy", Math.min(1, Math.max(0, 1 - over / 70)).toFixed(3));
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const sizes = new ResizeObserver(() => {
      setClear(Math.max(...copies.map((copy) => (parseFloat(getComputedStyle(copy).top) || 0) + copy.offsetHeight + 10)));
      ask();
    });
    copies.forEach((copy) => sizes.observe(copy));
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section id="servicios" className="day" aria-labelledby="day-title">
      <Sky onHour={onHour} fade={[0.75, 0.75]} tree={tree} />
      <header className="day__intro" data-hour={DAWN}>
        <div className="container">
          <WordReveal as="h2" id="day-title" className="t-hero" text={d.title} />
          <p className="t-lead day__lead">{d.lead}</p>
        </div>
      </header>
      <div className="day__scenes">
        <div className="container dial" ref={dial}>
          {/* Cada cifra en su casilla: el reloj corre sin bailar. */}
          <p className="dial__clock hour" aria-hidden="true">
            {Array.from(DAY[0].hour, (c, i) => (
              <span key={i}>{c}</span>
            ))}
          </p>
          <nav className="dial__track" aria-label={d.title.replace("\n", " ")}>
            {DAY.map(({ slug, hour }) => (
              <a key={slug} className="dial__stop" href={`#hora-${slug}`} aria-label={`${hour} ${d.scenes[slug].title}`}>
                <span className="dial__label">{hour}</span>
              </a>
            ))}
            <span className="dial__sun" aria-hidden="true" />
          </nav>
        </div>
        {DAY.map(({ slug, hour, at }) => {
          const scene = d.scenes[slug];
          const card = cards.find((c) => c.slug === slug)!;
          return (
            <article key={slug} id={`hora-${slug}`} className="container scene" data-hour={at} aria-labelledby={`scene-${slug}`}>
              <div className="scene__copy">
                <time className="hour scene__hour" dateTime={hour}>
                  {hour}
                </time>
                <h3 id={`scene-${slug}`} className="t-title">
                  {scene.title}
                </h3>
                <p className="t-body scene__body">{scene.body}</p>
                <Link href={`/servicios/${slug}`} className="btn-ghost">
                  {card.title}
                  <ArrowRight />
                </Link>
              </div>
              <Demo slug={slug} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
