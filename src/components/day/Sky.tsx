"use client";

// El cielo de una sección (lib/sky): un lienzo que se queda quieto detrás
// mientras el contenido pasa por delante. La hora sale de los elementos con
// data-hour que haya en la sección: mientras uno está a la altura de lectura
// manda la suya, y entre uno y otro el sol sigue su camino. Con movimiento
// reducido la hora cambia igual con el scroll, pero nada se mueve solo. Sin
// WebGL queda el degradado de la hoja de estilos (.sky).

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import type { SkyState } from "@/lib/sky/renderer";

/** clear: px desde arriba que el árbol y el sol dejan libres en ordenador. */
type Tree = { x: number; base: number; height: number; clear?: number };

const NO_TREE: SkyState["tree"] = [0, 0, 1, 0];
/** Milisegundos por fotograma a partir de los que se baja la definición, y hasta dónde. */
const SLOW = 30;
const QUALITIES = [1, 0.75, 0.55];
const smooth = (t: number) => t * t * (3 - 2 * t);

type Props = {
  /** El árbol en el paisaje, en ordenador; en vertical va centrado y más pequeño. */
  tree?: Tree | null;
  /** Hora fija, si la sección no lleva marcas data-hour. */
  hour?: number;
  /** Dónde se queda el sol (x de 0 a 1) si no debe cruzar por detrás del texto. */
  sun?: number;
  /** Cuánto tarda el cielo en nacer y en apagarse, en alturas de pantalla. */
  fade?: [number, number];
  /** Se llama con la hora (0 a 30) cada vez que cambia. */
  onHour?: (hour: number) => void;
};

export function Sky({ tree = { x: 0.23, base: 0.075, height: 0.46 }, hour = 7, sun, fade = [0.7, 0.7], onHour }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const options = useRef({ tree, hour, sun, fade, onHour });

  useEffect(() => {
    options.current = { tree, hour, sun, fade, onHour };
  });

  useEffect(() => {
    const el = root.current;
    const host = el?.parentElement;
    const pin = el?.firstElementChild as HTMLElement | null;
    if (!el || !host || !pin) return;
    const reduced = prefersReducedMotion();
    let disposed = false;
    let raf = 0;
    let visible = false;
    let renderer: import("@/lib/sky/renderer").SkyRenderer | null = null;
    let marks: { hour: number; from: number; to: number }[] = [];
    let top = 0;
    let height = 0;
    let vh = window.innerHeight;
    let shown = Number.NaN;
    let last = performance.now();
    let clock = 0;

    const measure = () => {
      vh = pin.clientHeight || window.innerHeight;
      const box = host.getBoundingClientRect();
      top = box.top + window.scrollY;
      height = box.height;
      marks = Array.from(host.querySelectorAll<HTMLElement>("[data-hour]"), (m) => {
        const r = m.getBoundingClientRect();
        const y = r.top + window.scrollY;
        return { hour: Number(m.dataset.hour), from: y + Math.min(vh * 0.12, r.height / 2), to: y + r.height - Math.min(vh * 0.12, r.height / 2) };
      });
      renderer?.resize();
    };

    const hourAt = (y: number) => {
      if (!marks.length) return options.current.hour;
      const next = marks.findIndex((m) => y < m.from);
      if (next === 0) return marks[0].hour;
      const at = marks[next === -1 ? marks.length - 1 : next - 1];
      if (next === -1 || y <= at.to) return at.hour;
      const to = marks[next];
      return at.hour + (to.hour - at.hour) * smooth((y - at.to) / (to.from - at.to));
    };

    const draw = (now: number) => {
      const dt = Math.max(0, now - last);
      last = now;
      clock += Math.min(64, dt) / 1000;
      const scroll = window.scrollY;
      const target = hourAt(scroll + vh * 0.5);
      const before = shown;
      shown = Number.isNaN(shown) || reduced ? target : shown + (target - shown) * (1 - Math.pow(0.88, dt / 16.67));
      // Un minuto de diferencia ya no se ve en la luz, pero sí en el reloj.
      if (Math.abs(target - shown) < 0.017) shown = target;
      if (shown !== before) options.current.onHour?.(shown);
      if (!renderer) return;
      const { tree: t, sun: x, fade: f } = options.current;
      const { clientWidth: w } = renderer.canvas;
      // Dónde cae el lienzo: fijado dentro de la sección, sin salirse de ella.
      const pinned = Math.min(Math.max(scroll, top), top + height - vh);
      const tall = w < vh;
      renderer.draw({
        time: reduced ? 3 : clock,
        hour: shown,
        sun: tall ? 0.84 : x,
        lid: tall || !t?.clear ? undefined : 1 - t.clear / vh,
        tree: t ? (tall ? [0.5, 0.045, Math.min(t.height * 0.8, (w / vh) * 0.62), 1] : [t.x, t.base, Math.max(0.2, Math.min(t.height, 1 - t.base - (t.clear ?? 0) / vh)), 1]) : NO_TREE,
        edge: [(top - pinned) / vh, (top + height - pinned) / vh, Math.max(0.001, f[0]), Math.max(0.001, f[1])],
      });
    };

    // Si durante medio segundo largo los fotogramas llegan tarde, menos píxeles.
    let pace = 16;
    let frames = 0;
    const watch = (dt: number) => {
      pace += (Math.min(dt, 200) - pace) * 0.08;
      if (++frames < 40 || pace < SLOW || !renderer) return;
      frames = 0;
      const next = QUALITIES[QUALITIES.indexOf(renderer.quality) + 1];
      if (!next) return;
      renderer.quality = next;
      renderer.resize();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      watch(now - last);
      draw(now);
    };
    const once = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!visible || document.hidden || disposed) return;
      last = performance.now();
      frames = 0;
      raf = requestAnimationFrame(reduced ? draw : loop);
    };

    // El shader y el árbol se preparan al acercarse, no al cargar la página.
    const start = async () => {
      const { SkyRenderer } = await import("@/lib/sky/renderer");
      if (disposed || renderer) return;
      const canvas = document.createElement("canvas");
      pin.append(canvas);
      try {
        renderer = new SkyRenderer(canvas);
      } catch {
        canvas.remove();
        return;
      }
      measure();
      draw(performance.now());
      el.dataset.on = "true";
      run();
    };

    let asked = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || asked) return;
        asked = true;
        near.disconnect();
        void start();
      },
      { rootMargin: "120% 0px" },
    );
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    const sizes = new ResizeObserver(() => {
      measure();
      once();
      if (!reduced) run();
    });
    measure();
    near.observe(host);
    seen.observe(host);
    sizes.observe(host);
    sizes.observe(document.body);
    document.addEventListener("visibilitychange", run);
    if (reduced) window.addEventListener("scroll", once, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      near.disconnect();
      seen.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("scroll", once);
      renderer?.dispose();
      renderer?.canvas.remove();
      delete el.dataset.on;
    };
  }, []);

  return (
    <div className="sky" ref={root} aria-hidden="true">
      <div className="sky__pin" />
    </div>
  );
}
