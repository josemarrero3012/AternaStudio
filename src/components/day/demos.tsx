"use client";

// Las cuatro escenas de «Un día con tu web». Cada una enseña el servicio
// funcionando con el negocio que escribe el visitante (lib/guest.ts): su web,
// su sitio en el buscador, su teléfono y su noche. Todas son la misma pieza
// (.pane, day.css): los mandos arriba, lo que pasa en medio y la nota abajo.

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useI18n } from "@/lib/i18n";
import { LOOKS, NAME_MAX, SECTORS, setGuest, useGuest, type Look, type Sector } from "@/lib/guest";
import { prefersReducedMotion } from "@/lib/motion";
import type { ServiceSlug } from "@/lib/pricing";
import { ArrowRight } from "../icons";
import { CityMap } from "./CityMap";
import { CareIcon, LockIcon, SearchIcon, SectorIcon } from "./demoIcons";
import { SiteArt } from "./SiteArt";
import { clockText } from "./sky";
import { VoiceOrb } from "./VoiceOrb";

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/** El nombre escrito o, si aún no hay, el de ejemplo. */
function useBusiness() {
  const { t } = useI18n();
  const guest = useGuest();
  return { ...guest, name: guest.name.trim() || t.day.exampleName, typed: guest.name };
}

/** Avisa una vez, cuando la pieza ya se ve casi entera. Con movimiento reducido no avisa. */
function useArrival(onArrive: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const arrive = useRef(onArrive);
  useEffect(() => {
    arrive.current = onArrive;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        arrive.current();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { id: T; label: string; mark?: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
}) {
  const group = useId();
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice__options">
        {options.map((o) => (
          <label key={o.id} className="choice__option">
            <input type="radio" name={group} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>
              {o.mark}
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function NameField() {
  const { t } = useI18n();
  const id = useId();
  const { typed } = useBusiness();
  return (
    <div className="name-field">
      <label htmlFor={id}>{t.day.nameLabel}</label>
      <input
        id={id}
        type="text"
        value={typed}
        maxLength={NAME_MAX}
        placeholder={t.day.exampleName}
        autoComplete="organization"
        spellCheck={false}
        onChange={(e) => setGuest({ name: e.target.value })}
      />
    </div>
  );
}

// 07:00 — la web ---------------------------------------------------------------

/** «Casa Lumbre» → casalumbre.com (solo para la barra del boceto). */
const domain = (name: string) =>
  (name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "") || "tunegocio") + ".com";

/** La portada del negocio. La misma pieza en el ordenador y en el móvil: se recoloca según su ancho. */
function Sketch({ name, sector, look }: { name: string; sector: Sector; look: Look }) {
  const { t } = useI18n();
  const s = t.day.sectors[sector];
  return (
    <div className="sketch" data-look={look} key={`${look}-${sector}`}>
      <div className="sketch__top">
        <span className="sketch__brand">{name}</span>
        <span className="sketch__nav">
          {s.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
        <span className="sketch__menu" />
      </div>
      <div className="sketch__picture">
        <SiteArt sector={sector} />
      </div>
      <div className="sketch__copy">
        <p className="sketch__headline">{s.headline}</p>
        <p className="sketch__sub">{s.sub}</p>
        <span className="sketch__cta">{s.cta}</span>
      </div>
      <div className="sketch__items">
        {s.items.map((n) => (
          <span key={n}>
            {n}
            <ArrowRight size={13} />
          </span>
        ))}
      </div>
    </div>
  );
}

function WebDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector, look } = useBusiness();
  const message = fill(d.web.message, { name, sector: d.sectors[sector].label, look: d.looks[look] });
  return (
    <div className="demo pane demo--web">
      <div className="composer">
        <NameField />
        <Choice
          legend={d.sectorLabel}
          options={SECTORS.map((id) => ({ id, label: d.sectors[id].label, mark: <SectorIcon sector={id} /> }))}
          value={sector}
          onChange={(id) => setGuest({ sector: id })}
        />
        <Choice
          legend={d.lookLabel}
          options={LOOKS.map((id) => ({ id, label: d.looks[id], mark: <span className="swatch" data-look={id} aria-hidden="true" /> }))}
          value={look}
          onChange={(id) => setGuest({ look: id })}
        />
      </div>
      {/* Es una imagen de una web, no una web: sus textos no son enlaces ni
          titulares de esta página. */}
      <figure className="screens" role="img" aria-label={fill(d.web.preview, { name })}>
        <div className="browser" aria-hidden="true">
          <div className="browser__bar">
            <span className="browser__dots" />
            <span className="browser__url">
              <LockIcon />
              {domain(name)}
            </span>
          </div>
          <div className="browser__page">
            <Sketch name={name} sector={sector} look={look} />
          </div>
        </div>
        <div className="phone" aria-hidden="true">
          <div className="phone__page">
            <Sketch name={name} sector={sector} look={look} />
          </div>
        </div>
      </figure>
      <div className="demo__foot">
        <p className="demo__note">{d.web.note}</p>
        <Link href={`/contacto?mensaje=${encodeURIComponent(message)}`} className="btn-primary">
          {d.web.want}
          <ArrowRight />
        </Link>
      </div>
    </div>
  );
}

// 12:00 — el buscador -----------------------------------------------------------

/** Puesto (1 = arriba) en cada mes del ejemplo: a saltos y sin llegar al primero. */
const RANK = [7, 7, 7, 6, 5, 6, 4, 4, 5, 3, 3, 2, 2];
const ROWS = 7;
const MONTHS = RANK.length - 1;
const phaseOf = (month: number) => (month === 0 ? 0 : month < 3 ? 1 : month < 7 ? 2 : 3);

/** Alto de cada mes en la gráfica, de 0 (arriba) a 100. */
const heightOf = (month: number) => 14 + ((RANK[month] - 1) / (ROWS - 1)) * 70;

/** La curva: pasa por todos los meses y no se pasa de largo en ninguno. */
const CURVE = RANK.reduce((path, _, i) => {
  const x = (i / MONTHS) * 100;
  const y = heightOf(i);
  if (!i) return `M0 ${y}`;
  const mid = ((i - 0.5) / MONTHS) * 100;
  return `${path} C${mid} ${heightOf(i - 1)} ${mid} ${y} ${x} ${y}`;
}, "");

function Curve({ lit }: { lit?: boolean }) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg className={lit ? "climb__curve climb__curve--lit" : "climb__curve"} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`}>
          <stop offset="0" stopColor="#6b78ff" />
          <stop offset=".55" stopColor="#a86bf5" />
          <stop offset="1" stopColor="#f0a6e8" />
        </linearGradient>
        <linearGradient id={`${id}f`} x2="0" y2="1">
          <stop offset="0" stopColor="#a86bf5" stopOpacity=".42" />
          <stop offset="1" stopColor="#6b78ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {lit ? <path d={`${CURVE} V100 H0Z`} fill={`url(#${id}f)`} /> : null}
      <path d={CURVE} fill="none" stroke={lit ? `url(#${id}s)` : "currentColor"} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function SeoDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector } = useBusiness();
  const [month, setMonth] = useState(0);
  const touched = useRef(false);
  const timer = useRef(0);
  const s = d.sectors[sector];
  const rank = RANK[month];

  // Al llegar a la escena el tiempo avanza solo una vez, hasta el sexto mes,
  // para que se entienda qué hace el control. Si se toca, manda quien toca.
  const root = useArrival(() => {
    timer.current = window.setInterval(() => {
      if (touched.current) return window.clearInterval(timer.current);
      setMonth((m) => {
        if (m >= 6) window.clearInterval(timer.current);
        return Math.min(6, m + 1);
      });
    }, 760);
  });
  useEffect(() => () => window.clearInterval(timer.current), []);

  const label = month === 0 ? d.seo.start : fill(d.seo.month, { n: month });
  const position = fill(d.seo.position, { n: rank });
  return (
    <div className="demo pane demo--seo" ref={root}>
      <p className="search__box">
        <SearchIcon />
        <span className="search__query" key={sector} style={vars({ "--n": s.query.length })}>
          {s.query}
        </span>
      </p>
      <div className="search">
        <div className="search__results" aria-hidden="true">
          {Array.from({ length: ROWS - 1 }, (_, i) => (
            // Los demás ocupan los puestos que deja libres el tuyo.
            <div key={i} className="search__row" style={vars({ "--at": i + 1 < rank ? i : i + 1 })}>
              <i className="search__thumb" data-tone={i % 3} />
              <span style={{ inlineSize: `${44 + ((i * 17) % 31)}%` }} />
              <span style={{ inlineSize: `${70 - ((i * 13) % 27)}%` }} />
            </div>
          ))}
          <div className="search__row search__row--you" style={vars({ "--at": rank - 1 })}>
            <i className="search__thumb search__thumb--you">
              <SectorIcon sector={sector} />
            </i>
            <strong>{name}</strong>
            <span>{s.sub}</span>
          </div>
        </div>
        <CityMap name={name} reach={(ROWS - rank) / (ROWS - 1)} />
      </div>
      <div className="climb">
        <div className="climb__head">
          <output className="climb__month">{label}</output>
          <span className="climb__rank">{position}</span>
        </div>
        <div className="climb__chart" style={vars({ "--p": month / MONTHS, "--y-n": heightOf(month) / 100 })}>
          <span className="climb__grid" aria-hidden="true" />
          <Curve />
          <Curve lit />
          <span className="climb__now" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={MONTHS}
            step={1}
            value={month}
            aria-label={d.seo.slider}
            aria-valuetext={`${label}. ${position}`}
            onChange={(e) => {
              touched.current = true;
              setMonth(Number(e.target.value));
            }}
          />
        </div>
        <p className="climb__phase">{d.seo.phases[phaseOf(month)]}</p>
      </div>
      <p className="demo__note">{d.seo.note}</p>
    </div>
  );
}

// 21:00 — el teléfono -------------------------------------------------------------

const WORD = 0.055; // s por palabra
const PAUSE = 0.55; // s entre un turno y otro

function Line({ text, at, us }: { text: string; at: number; us?: boolean }) {
  return (
    <p className={us ? "call__line call__line--us" : "call__line"} style={vars({ "--at": `${at}s` })}>
      {text.split(" ").map((word, i) => (
        <span key={i} className="call__word" style={{ animationDelay: `${(at + 0.15 + i * WORD).toFixed(2)}s` }}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

function VoiceDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector } = useBusiness();
  const [ask, setAsk] = useState("0");
  const [phase, setPhase] = useState<"still" | "waiting" | "playing">("still");
  const [voice, setVoice] = useState<"us" | "caller" | null>(null);
  const talk = [d.sectors[sector], d.voice.hours, d.voice.person][Number(ask)];
  const greet = fill(d.voice.greet, { name });

  // Los turnos, uno detrás de otro: lo que dura cada uno sale de sus palabras.
  const turns: { who: "us" | "caller"; text: string; at: number; end: number }[] = [];
  for (const [who, text] of [
    ["us", greet],
    ["caller", talk.ask],
    ["us", talk.reply],
  ] as const) {
    const at = turns.length ? turns[turns.length - 1].end + PAUSE : 0.3;
    turns.push({ who, text, at, end: at + 0.15 + text.split(" ").length * WORD + 0.5 });
  }
  const end = turns[turns.length - 1].end;
  const timing = turns.map((turn) => `${turn.who}:${turn.at.toFixed(2)}:${turn.end.toFixed(2)}`).join("|");

  const root = useArrival(() => setPhase("playing"));
  useEffect(() => {
    if (!prefersReducedMotion() && root.current && root.current.getBoundingClientRect().top > window.innerHeight * 0.65) setPhase((p) => (p === "still" ? "waiting" : p));
  }, [root]);
  useEffect(() => {
    if (phase !== "playing") return;
    const timers = timing.split("|").flatMap((turn) => {
      const [who, from, to] = turn.split(":");
      return [window.setTimeout(() => setVoice(who as "us" | "caller"), Number(from) * 1000), window.setTimeout(() => setVoice(null), Number(to) * 1000)];
    });
    return () => {
      timers.forEach(window.clearTimeout);
      setVoice(null);
    };
  }, [phase, timing, ask]);

  return (
    <div className="demo pane demo--voice" ref={root} data-phase={phase}>
      <div className="call">
        <div className="call__side">
          <VoiceOrb speaking={voice} />
          <p className="call__status">
            <span className="call__live" aria-hidden="true" />
            {d.voice.closed}
          </p>
          <Choice
            legend={d.voice.choose}
            options={d.voice.asks.map((label, i) => ({ id: String(i), label }))}
            value={ask}
            onChange={(id) => {
              setAsk(id);
              if (!prefersReducedMotion()) setPhase("playing");
            }}
          />
        </div>
        <div className="call__talk" aria-live="polite" key={`${ask}-${phase === "playing"}`}>
          {turns.map((turn, i) => (
            <Line key={i} text={turn.text} at={turn.at} us={turn.who === "us"} />
          ))}
          <div className="call__note" style={vars({ "--at": `${(end + 0.2).toFixed(2)}s` })}>
            <span className="call__note-icon" aria-hidden="true">
              <SectorIcon sector={sector} />
            </span>
            <p>{d.voice.noteTitle}</p>
            <p>{talk.note}</p>
          </div>
        </div>
      </div>
      <p className="demo__note">{d.voice.disclaimer}</p>
    </div>
  );
}

// 03:00 — la noche ---------------------------------------------------------------

const NIGHT = { from: 0.5, to: 7.25 };
const hoursOf = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
};
const spot = (h: number) => (h - NIGHT.from) / (NIGHT.to - NIGHT.from);

/** El pulso de la web: una línea en calma con un latido en cada tarea. */
function heartbeat(events: number[]) {
  let d = "";
  for (let x = 0; x <= 1000; x += 2) {
    let y = 74 + Math.sin(x * 0.021) * 1.6;
    for (const e of events) {
      const u = (x - e * 1000) / 9;
      if (Math.abs(u) < 4) y -= Math.exp(-u * u) * 40 - Math.exp(-(u - 1.7) * (u - 1.7) * 1.6) * 20 - Math.exp(-(u + 1.8) * (u + 1.8) * 1.6) * 7;
    }
    d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return d;
}

function CareDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name } = useBusiness();
  const events = d.care.log.map((e) => hoursOf(e.time));
  const pulse = heartbeat(events.map(spot));
  const goal = useRef(NIGHT.to);
  const [arrived, setArrived] = useState(false);
  const root = useArrival(() => setArrived(true));

  // La noche pasa una vez al llegar; después, al señalar una línea, la luz
  // vuelve a su hora. Todo va directo al DOM: cambia en cada fotograma.
  const key = events.join();
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const at = key.split(",").map(Number);
    const rows = Array.from(el.querySelectorAll<HTMLElement>(".watch li"));
    const clock = el.querySelector(".night__clock");
    let raf = 0;
    let hour = NIGHT.from;
    let touring = false;
    const paint = () => {
      el.style.setProperty("--p", spot(hour).toFixed(4));
      if (clock) clock.textContent = clockText(hour);
      rows.forEach((row, i) => {
        row.dataset.lit = String(hour >= at[i] - 0.01);
        row.dataset.now = String(Math.abs(hour - at[i]) < 0.12);
      });
    };
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      if (touring) {
        // Más despacio al pasar por cada tarea.
        const nearest = Math.min(...at.map((h) => Math.abs(h - hour)));
        hour = Math.min(goal.current, hour + dt * (nearest < 0.18 ? 0.42 : 1.7));
        if (hour >= goal.current) touring = false;
      } else hour += (goal.current - hour) * Math.min(1, dt * 7);
      paint();
      if (touring || Math.abs(goal.current - hour) > 0.004) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const point = (e: Event) => {
      const i = rows.indexOf((e.target as Element).closest("li") as HTMLElement);
      if (i < 0) return;
      touring = false;
      goal.current = at[i];
      wake();
    };
    const leave = () => {
      goal.current = NIGHT.to;
      wake();
    };
    paint();
    if (arrived) {
      touring = true;
      wake();
    }
    const list = el.querySelector(".watch");
    list?.addEventListener("pointerover", point);
    list?.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      list?.removeEventListener("pointerover", point);
      list?.removeEventListener("pointerleave", leave);
      el.style.removeProperty("--p");
    };
  }, [root, key, arrived]);

  return (
    <div className="demo pane demo--care" ref={root}>
      <div className="night" aria-hidden="true">
        <p className="night__head">
          <span className="night__live" />
          {domain(name)}
          <span className="night__clock">{clockText(NIGHT.to)}</span>
        </p>
        <div className="night__graph">
          <span className="night__dawn" />
          {[false, true].map((lit) => (
            <svg key={String(lit)} className={lit ? "night__pulse night__pulse--lit" : "night__pulse"} viewBox="0 0 1000 100" preserveAspectRatio="none">
              <path d={pulse} vectorEffect="non-scaling-stroke" />
            </svg>
          ))}
          {events.map((h, i) => (
            <i key={i} className="night__mark" style={{ insetInlineStart: `${spot(h) * 100}%` }} />
          ))}
          <span className="night__now" />
        </div>
      </div>
      <ol className="watch">
        {d.care.log.map((entry, i) => (
          <li key={entry.time}>
            <span className="watch__icon" aria-hidden="true">
              <CareIcon step={i} />
            </span>
            <time dateTime={entry.time}>{entry.time}</time>
            <span>{fill(entry.text, { name })}</span>
          </li>
        ))}
      </ol>
      <p className="demo__note">{d.care.note}</p>
    </div>
  );
}

export function Demo({ slug }: { slug: ServiceSlug }) {
  if (slug === "web") return <WebDemo />;
  if (slug === "seo") return <SeoDemo />;
  if (slug === "asistente-ia") return <VoiceDemo />;
  return <CareDemo />;
}
