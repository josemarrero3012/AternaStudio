"use client";

// La portada: el árbol de Aterna hecho de partículas (WebGL). Al abrir, las
// partículas llegan desde la profundidad y forman el árbol del símbolo; al
// hacer scroll se deshacen en un sistema de raíces («Lo que no se ve…») y
// de ellas crece un árbol de verdad, sobre el que se escribe un texto letra a
// letra; al subir «01 — Estudio» por encima, la copa se suelta en luz y la
// escena se funde en la noche de la página. El puntero no las mueve: las
// enciende. No hay pantalla de carga: la página se ve en cuanto llega y el
// titular entra palabra a palabra mientras se forma el árbol. Las formas y
// el shader están en src/lib/tree/.
//
// Todo el movimiento sale de un solo efecto de montaje (su cierre lleva el
// bucle del scroll) y se limpia al desmontar: con
// StrictMode el efecto se monta dos veces en desarrollo. Los lienzos WebGL se
// crean dentro del efecto (un <canvas> de JSX se reutilizaría con el
// contexto ya perdido del primer montaje).

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { ArrowRight } from "./icons";
import { Link, useI18n } from "@/lib/i18n";
import { startIntro } from "@/lib/intro";
import { prefersReducedMotion } from "@/lib/motion";
import {
  POINTER_SMOOTHING,
  SCROLL_SMOOTHING,
  TIMING,
  WRITE,
  type Timing,
} from "@/lib/journey/config";
import { clamp, damp, invLerp, lerp, smoothstep, stateStyle } from "@/lib/journey/motion";
import { ASSEMBLE_AGAIN_MS, ASSEMBLE_MS, MASK_URL, MORPH, POSTER_URL, particleCount } from "@/lib/tree/config";
import { ParticleRenderer, PosterRenderer, type TreeRenderer } from "@/lib/tree/renderer";
import { buildShapes, loadMask, type Shapes } from "@/lib/tree/shapes";

/** La pantalla de carga ya salió en esta vida de la página (al volver a la portada sin recargar no se repite). */
let played = false;

/** Las formas, construidas una vez por página y número de partículas. */
let shapesCache: { count: number; shapes: Promise<Shapes> } | null = null;
function getShapes(count: number) {
  if (!shapesCache || shapesCache.count !== count) {
    shapesCache = { count, shapes: loadMask(MASK_URL).then((mask) => buildShapes(mask, count)) };
    shapesCache.shapes.catch(() => {
      shapesCache = null; // la próxima vez, otro intento
    });
  }
  return shapesCache.shapes;
}

/** Cada palabra, su propio span (numeradas a lo largo de las dos líneas). */
function Words({ text, start }: { text: string; start: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="journey__word" data-word style={{ "--i": start + i } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

function CopyState({
  ref,
  kind,
  id,
  headline,
  body,
  children,
}: {
  ref: Ref<HTMLElement>;
  kind: "mid";
  id?: string;
  headline: string;
  body: string;
  children?: ReactNode;
}) {
  const [a = "", b = ""] = headline.split("\n");
  const firstCount = a.split(" ").length;
  return (
    <section ref={ref} className={`journey__copy journey__copy--${kind}`} aria-labelledby={id}>
      <h2 className="journey__headline" id={id}>
        <span className="journey__line journey__line--sans trim">
          <Words text={a} start={0} />
        </span>{" "}
        {/* El espacio de arriba no se ve (líneas en bloque), pero separa las
            dos líneas en el texto: «mejor es», no «mejores». */}
        <span className="journey__line journey__line--serif trim">
          <Words text={b} start={firstCount} />
        </span>
      </h2>
      <div className="journey__detail" data-detail>
        <p className="journey__body">{body}</p>
        {children}
      </div>
    </section>
  );
}

/**
 * El texto que se escribe sobre el árbol, como el de TIGRIS: grande, centrado
 * y letra a letra según se baja. Las palabras entre asteriscos van en cursiva
 * con la luz del logo (cada letra, su tramo del degradado). Los lectores de
 * pantalla leen el texto entero de una vez.
 */
function WriteState({ ref, text }: { ref: Ref<HTMLElement>; text: string }) {
  let n = 0;
  const plain = text.replaceAll("*", "");
  return (
    <section ref={ref} className="journey__write">
      <p className="journey__write-text">
        <span className="sr-only">{plain}</span>
        <span aria-hidden="true">
          {text.split("*").map((part, k) => {
            const accent = k % 2 === 1;
            const words = part.split(" ");
            return (
              <span key={k} className={accent ? "journey__write-accent" : undefined}>
                {words.map((word, w) => (
                  <span key={w}>
                    {word ? (
                      <span className="journey__write-word">
                        {Array.from(word).map((ch, c, all) => (
                          <span
                            key={c}
                            className="journey__char"
                            data-char={n++}
                            style={accent ? ({ "--g": all.length > 1 ? c / (all.length - 1) : 0.5 } as CSSProperties) : undefined}
                          >
                            {ch}
                          </span>
                        ))}
                      </span>
                    ) : null}
                    {w < words.length - 1 ? " " : null}
                  </span>
                ))}
              </span>
            );
          })}
        </span>
      </p>
    </section>
  );
}

/**
 * La entrada, como la de TIGRIS (sin antetítulo): el nombre enorme sobre el
 * árbol, el lema debajo y «desliza» abajo. El nombre (decorativo: el logo de
 * la cabecera ya lo dice) se va en cuanto empieza el scroll; el resto, poco
 * después. El titular de la página es el lema.
 */
function HeroState({
  nameRef,
  restRef,
  headline,
  scrollCue,
  cta,
  support,
  tryIt,
  intro,
}: {
  nameRef: Ref<HTMLDivElement>;
  restRef: Ref<HTMLDivElement>;
  headline: string;
  scrollCue: string;
  cta: string;
  support: string;
  tryIt: string;
  intro: boolean;
}) {
  const letters = Array.from("Aterna");
  return (
    <section className={`journey__hero${intro ? " is-intro" : ""}`} aria-labelledby="journey-title">
      <div ref={nameRef} className="journey__name-wrap" aria-hidden="true">
        <p className="journey__name">
          {letters.map((l, i) => (
            <span key={i} className="journey__letter" style={{ "--i": i } as CSSProperties}>
              {l}
            </span>
          ))}
        </p>
      </div>
      <div ref={restRef} className="journey__hero-rest">
        <h1 className="journey__tagline" id="journey-title">
          {headline.replace("\n", " ")}
        </h1>
        <p className="t-label journey__scroll" aria-hidden="true">
          <span className="journey__scroll-line" />
          {scrollCue}
        </p>
        {/* Qué hacemos y los dos caminos: escribir o probarlo ya. Mientras se
            ve la portada, el botón va aquí y no en la cabecera. */}
        <div className="journey__offer">
          <p className="journey__support">{support}</p>
          <div className="journey__actions">
            <Link href="/contacto" className="btn-primary">
              {cta}
              <ArrowRight />
            </Link>
            <a href="#servicios" className="btn-ghost">
              {tryIt}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  const { t } = useI18n();
  const j = t.journey;
  // Sin pantalla de carga: la entrada (las letras del nombre, el lema…)
  // empieza en cuanto se pinta la página.
  const intro = true;

  const mainRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const caveRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLElement>(null);
  const writeRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const main = mainRef.current;
    const stage = stageRef.current;
    const probe = probeRef.current;
    const caveHost = caveRef.current;
    const name = nameRef.current;
    const hero = heroRef.current;
    const mid = midRef.current;
    const write = writeRef.current;
    if (!main || !stage || !probe || !caveHost || !name || !hero || !mid || !write) return;

    let alive = true;
    const reduced = prefersReducedMotion();
    const root = document.documentElement;
    // Al volver a la portada sin recargar, las partículas llegan más deprisa.
    const skip = played;

    // El lienzo del árbol --------------------------------------------------
    const canvas = document.createElement("canvas");
    canvas.className = "journey__canvas";
    canvas.setAttribute("role", "img");
    caveHost.appendChild(canvas);
    canvasRef.current = canvas;
    let renderer: TreeRenderer | null = null;
    const showPoster = (err: unknown) => {
      console.warn("[árbol] sin partículas, imagen fija:", err);
      try {
        renderer = new PosterRenderer(canvas, POSTER_URL, () => {
          needsDraw = true;
        });
      } catch (e) {
        console.warn("[árbol] sin canvas:", e);
      }
    };
    // Listo cuando las partículas (o la imagen fija) pueden dibujarse.
    const treeReady = getShapes(particleCount(window.innerWidth))
      .then((shapes) => {
        if (!alive) return;
        try {
          renderer = new ParticleRenderer(canvas, shapes);
        } catch (err) {
          showPoster(err);
        }
        needsDraw = true;
      })
      .catch((err) => {
        if (alive) showPoster(err);
      });

    // Estado del bucle ------------------------------------------------------
    let target = 0;
    let progress = 0;
    let unit = 1;
    let onScreen = true;
    let handoff = 0;
    let drawnHandoff = Number.NaN;
    let needsDraw = true;
    let lastProgress = Number.NaN;
    const pointer = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };
    let energy = 0;
    let energyTarget = 0;
    // La entrada de las partículas: empieza con la del titular (o ya, si la
    // pantalla de carga salió antes en esta página).
    let assembleFrom = Number.NaN;
    const assembleMs = skip ? ASSEMBLE_AGAIN_MS : ASSEMBLE_MS;
    const startAssemble = () => {
      if (Number.isNaN(assembleFrom)) assembleFrom = performance.now();
    };
    const t0 = performance.now();

    const header = document.querySelector<HTMLElement>(".header");
    // La sección siguiente («01 — Estudio») sube por encima del escenario en
    // el último tramo (journey.css, «Paso a la sección siguiente»).
    const next = main.nextElementSibling as HTMLElement | null;
    const measure = () => {
      const r = main.getBoundingClientRect();
      const vh = window.innerHeight;
      target = clamp(-r.top / Math.max(1, main.offsetHeight - vh));
      const nextTop = next ? next.getBoundingClientRect().top : r.bottom;
      // El paso va pegado a donde está la sección de verdad (sin suavizar):
      // de 0, con su borde abajo, a 1, con su borde arriba.
      handoff = clamp(1 - nextTop / vh);
      onScreen = r.bottom > 0 && r.top < vh && nextTop > 0;
      // Mientras el recorrido está bajo la cabecera, esta va sin velo.
      const over = Math.min(r.bottom, nextTop) > (header?.offsetHeight ?? 84) ? "over" : "past";
      if (root.dataset.journey !== over) root.dataset.journey = over;
    };
    const measureUnit = () => {
      unit = probe.getBoundingClientRect().width / 100 || 1;
    };
    // El degradado de la segunda línea, continuo de la primera palabra a la
    // última (cada palabra lleva su trozo). offsetLeft no cuenta las
    // transformaciones de la entrada.
    const paintGradients = () => {
      for (const line of stage.querySelectorAll<HTMLElement>(".journey__line--serif")) {
        const width = line.offsetWidth;
        for (const w of line.querySelectorAll<HTMLElement>("[data-word]")) {
          w.style.backgroundSize = `${width}px 100%`;
          w.style.backgroundPosition = `${line.offsetLeft - w.offsetLeft}px 0`;
        }
      }
    };

    type Block = {
      el: HTMLElement;
      timing: Timing;
      words?: HTMLElement[];
      detail?: HTMLElement | null;
      last: { o: number; y: number; v: string; reveal: number[]; detail: number };
    };
    const block = (el: HTMLElement, timing: Timing, reveal = false): Block => ({
      el,
      timing,
      words: reveal ? Array.from(el.querySelectorAll<HTMLElement>("[data-word]")) : undefined,
      detail: reveal ? el.querySelector<HTMLElement>("[data-detail]") : undefined,
      last: { o: Number.NaN, y: Number.NaN, v: "", reveal: [], detail: Number.NaN },
    });
    const blocks = [block(name, TIMING.name), block(hero, TIMING.hero), block(mid, TIMING.mid, true)];
    const nameBlock = blocks[0];

    // El texto que se escribe: letra a letra con el scroll (cada una aparece
    // en una ventana de unas pocas letras, de borrosa a nítida) mientras el
    // bloque sube despacio por delante del árbol.
    const chars = Array.from(write.querySelectorAll<HTMLElement>("[data-char]"));
    const charLast = chars.map(() => Number.NaN);
    const writeLast = { o: Number.NaN, y: Number.NaN, v: "" };
    const WINDOW = 7; // letras a la vez a medio aparecer
    const applyWrite = () => {
      const s = stateStyle(progress, TIMING.write);
      const o = Math.round(s.opacity * 1000) / 1000;
      // Sube de +9 a -9 % de la pantalla a lo largo de todo su tramo.
      const span = invLerp(TIMING.write.enter[0], TIMING.write.exit[1], progress);
      const y = Math.round(lerp(0.09, -0.09, span) * window.innerHeight * 10) / 10;
      const v = s.visible ? "visible" : "hidden";
      if (o !== writeLast.o) write.style.opacity = String((writeLast.o = o));
      if (y !== writeLast.y) write.style.transform = `translate3d(0, ${(writeLast.y = y)}px, 0)`;
      if (v !== writeLast.v) write.style.visibility = writeLast.v = v;
      if (v === "hidden" && writeLast.o === 0 && progress < TIMING.write.enter[0]) return;
      const typed = reduced ? 1 : invLerp(WRITE[0], WRITE[1], progress);
      const head = typed * (chars.length + WINDOW);
      chars.forEach((el, i) => {
        const r = Math.round(smoothstep(clamp((head - i) / WINDOW)) * 100) / 100;
        if (r === charLast[i]) return;
        charLast[i] = r;
        el.style.opacity = String(r);
        el.style.filter = r > 0 && r < 1 ? `blur(${((1 - r) * 0.12).toFixed(3)}em)` : "";
      });
    };

    const applyBlocks = () => {
      for (const b of blocks) {
        const s = stateStyle(progress, b.timing);
        const L = b.last;
        const o = Math.round(s.opacity * 1000) / 1000;
        const y = Math.round(s.y * unit * 100) / 100;
        const v = s.visible ? "visible" : "hidden";
        if (o !== L.o) b.el.style.opacity = String((L.o = o));
        if (y !== L.y) b.el.style.transform = `translate3d(0, ${(L.y = y)}px, 0)`;
        if (v !== L.v) b.el.style.visibility = L.v = v;
        const enter = b.timing.enter;
        if (!b.words || !enter) continue;
        // Palabra a palabra: la transición lineal de 0,58 s de cada palabra lo suaviza.
        const local = invLerp(enter[0], enter[1], progress);
        const n = b.words.length;
        b.words.forEach((w, i) => {
          const r = Math.round(clamp((local - (i / n) * 0.58) / 0.34) * 1000) / 1000;
          if (r !== L.reveal[i]) w.style.setProperty("--reveal", String((L.reveal[i] = r)));
        });
        const d = Math.round(clamp((local - 0.62) / 0.38) * 1000) / 1000;
        if (b.detail && d !== L.detail) b.detail.style.setProperty("--detail", String((L.detail = d)));
      }
    };

    measureUnit();
    measure();
    paintGradients();

    // Bucle del scroll --------------------------------------------------------
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = clamp(now - last, 0, 100);
      last = now;
      progress = lerp(progress, target, damp(SCROLL_SMOOTHING, dt));
      if (Math.abs(target - progress) < 0.00005) progress = target;
      if (!reduced) {
        const k = damp(POINTER_SMOOTHING, dt);
        pointer.x = lerp(pointer.x, pointerTarget.x, k);
        pointer.y = lerp(pointer.y, pointerTarget.y, k);
        if (Math.abs(pointer.x - pointerTarget.x) < 0.0005) pointer.x = pointerTarget.x;
        if (Math.abs(pointer.y - pointerTarget.y) < 0.0005) pointer.y = pointerTarget.y;
      }
      energy = lerp(energy, energyTarget, damp(0.06, dt));
      const moved = progress !== lastProgress;
      if (moved) {
        applyBlocks();
        applyWrite();
        lastProgress = progress;
        // Mientras se ve el nombre grande, la cabecera va sin logo (como en TIGRIS).
        const named = nameBlock.last.o > 0.5 ? "on" : "off";
        if (root.dataset.journeyName !== named) root.dataset.journeyName = named;
      }
      // Tapado del todo, un último fotograma con el paso acabado (si el
      // scroll fue rápido, el anterior se quedó a medias) y nada más.
      if (!renderer || (!onScreen && handoff === drawnHandoff)) return;
      // La imagen fija solo se repinta si hace falta; las partículas, siempre.
      const still = renderer instanceof PosterRenderer;
      if (still && !needsDraw && !moved && handoff === drawnHandoff) return;
      if (!renderer.resize()) return;
      const assemble = reduced ? 1 : Number.isNaN(assembleFrom) ? 0 : clamp((now - assembleFrom) / assembleMs);
      renderer.draw({
        time: (now - t0) / 1000,
        assemble,
        morph1: invLerp(MORPH.roots[0], MORPH.roots[1], progress),
        morph2: invLerp(MORPH.final[0], MORPH.final[1], progress),
        handoff,
        // Mientras se lee el texto, el árbol baja algo de luz.
        dim: writeLast.o || 0,
        pointer,
        energy: reduced ? 0 : energy,
        motion: !reduced,
      });
      drawnHandoff = handoff;
      needsDraw = false;
    };
    raf = requestAnimationFrame(loop);

    const onScroll = () => measure();
    const onPointer = (e: PointerEvent) => {
      // Solo ratón y lápiz: con el dedo, el gesto de scroll movería la escena.
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (0.5 - e.clientY / window.innerHeight) * 2;
      energyTarget = 1;
    };
    const onLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
      energyTarget = 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    const ro = new ResizeObserver(() => {
      measureUnit();
      measure();
      paintGradients();
      needsDraw = true;
      lastProgress = Number.NaN; // los desplazamientos van en px de diseño
    });
    ro.observe(stage);

    // Entrada: sin pantalla de carga. Las partículas llegan en cuanto está
    // la silueta y el resto entra con su animación de CSS.
    void treeReady.then(startAssemble);
    startIntro();
    played = true;
    document.fonts?.ready.then(() => alive && paintGradients());

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      root.removeEventListener("mouseleave", onLeave);
      ro.disconnect();
      renderer?.dispose();
      canvas.remove();
      canvasRef.current = null;
      delete root.dataset.journey;
      delete root.dataset.journeyName;
    };
  }, []);

  // El texto alternativo sigue al idioma (entre /en, /nl y /de no se desmonta).
  useEffect(() => {
    canvasRef.current?.setAttribute("aria-label", j.label);
  }, [j.label]);

  return (
    <div ref={mainRef} className="journey" id="inicio">
      <div ref={stageRef} className="journey__stage">
        <div ref={probeRef} className="journey__probe" aria-hidden="true" />
        <div ref={caveRef} className="journey__cave">
          <noscript>
            <img className="journey__poster" src={POSTER_URL} alt={j.label} />
          </noscript>
        </div>
        <div className="journey__shade" aria-hidden="true" />
        <div className="journey__content">
          <HeroState
            nameRef={nameRef}
            restRef={heroRef}
            headline={t.hero.headline}
            scrollCue={j.scrollCue}
            cta={t.cta}
            support={t.hero.support}
            tryIt={t.day.tryIt}
            intro={intro}
          />
          <CopyState ref={midRef} kind="mid" id="journey-mid" headline={j.mid.headline} body={j.mid.body} />
          <WriteState ref={writeRef} text={j.write} />
        </div>
      </div>
    </div>
  );
}
