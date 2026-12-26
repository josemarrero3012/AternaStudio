"use client";

// Las cuatro escenas de «Un día con tu web». Cada una enseña el servicio
// funcionando con el negocio que escribe el visitante (lib/guest.ts): su web,
// su sitio en el buscador, su teléfono y su noche.

import { useEffect, useId, useRef, useState } from "react";
import { Link, useI18n } from "@/lib/i18n";
import { LOOKS, NAME_MAX, SECTORS, setGuest, useGuest } from "@/lib/guest";
import { prefersReducedMotion } from "@/lib/motion";
import type { ServiceSlug } from "@/lib/pricing";
import { ArrowRight } from "../icons";
import { SiteArt } from "./SiteArt";

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

/** El nombre escrito o, si aún no hay, el de ejemplo. */
function useBusiness() {
  const { t } = useI18n();
  const guest = useGuest();
  return { ...guest, name: guest.name.trim() || t.day.exampleName, typed: guest.name };
}

function Choice<T extends string>({ legend, options, value, onChange }: { legend: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  const group = useId();
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice__options">
        {options.map((o) => (
          <label key={o.id} className="choice__option">
            <input type="radio" name={group} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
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

function WebDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector, look } = useBusiness();
  const [view, setView] = useState<"desktop" | "mobile">("desktop");
  const s = d.sectors[sector];
  const message = fill(d.web.message, { name, sector: s.label, look: d.looks[look] });
  return (
    <div className="demo demo--web">
      <div className="composer">
        <NameField />
        <Choice legend={d.sectorLabel} options={SECTORS.map((id) => ({ id, label: d.sectors[id].label }))} value={sector} onChange={(id) => setGuest({ sector: id })} />
        <Choice legend={d.lookLabel} options={LOOKS.map((id) => ({ id, label: d.looks[id] }))} value={look} onChange={(id) => setGuest({ look: id })} />
        <Choice
          legend={d.web.view}
          options={[
            { id: "desktop", label: d.web.desktop },
            { id: "mobile", label: d.web.mobile },
          ]}
          value={view}
          onChange={setView}
        />
      </div>
      <figure className="browser" data-view={view} aria-label={fill(d.web.preview, { name })}>
        <div className="browser__bar" aria-hidden="true">
          <span className="browser__url">{domain(name)}</span>
        </div>
        {/* Es una imagen de una web, no una web: sus textos no son enlaces ni
            titulares de esta página. */}
        <div className="browser__page" aria-hidden="true">
          <div className="sketch" data-look={look} key={`${look}-${sector}`}>
            <div className="sketch__top">
              <span className="sketch__brand">{name}</span>
              <span className="sketch__nav">
                {s.nav.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </div>
            <div className="sketch__copy">
              <p className="sketch__headline">{s.headline}</p>
              <p className="sketch__sub">{s.sub}</p>
              <span className="sketch__cta">{s.cta}</span>
            </div>
            <SiteArt sector={sector} />
            <div className="sketch__items">
              {s.items.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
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
const phaseOf = (month: number) => (month === 0 ? 0 : month < 3 ? 1 : month < 7 ? 2 : 3);

function SeoDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector } = useBusiness();
  const [month, setMonth] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const s = d.sectors[sector];
  const rank = RANK[month];

  // Al llegar a la escena el tiempo avanza solo una vez, hasta el sexto mes,
  // para que se entienda qué hace el control. Si se toca, manda quien toca.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        timer = window.setInterval(() => {
          if (touched.current) return window.clearInterval(timer);
          setMonth((m) => {
            if (m >= 6) window.clearInterval(timer);
            return Math.min(6, m + 1);
          });
        }, 620);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const label = month === 0 ? d.seo.start : fill(d.seo.month, { n: month });
  return (
    <div className="demo demo--seo" ref={root}>
      <div className="search">
        <p className="search__box">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4.5 4.5" />
          </svg>
          {s.query}
        </p>
        <div className="search__results" aria-hidden="true">
          {Array.from({ length: ROWS - 1 }, (_, i) => {
            // Los demás ocupan los puestos que deja libres el tuyo.
            const at = i + 1 < rank ? i : i + 1;
            return (
              <div key={i} className="search__row" style={{ "--at": at } as React.CSSProperties}>
                <span style={{ inlineSize: `${46 + ((i * 17) % 31)}%` }} />
                <span style={{ inlineSize: `${72 - ((i * 13) % 27)}%` }} />
              </div>
            );
          })}
          <div className="search__row search__row--you" style={{ "--at": rank - 1 } as React.CSSProperties}>
            <strong>{name}</strong>
            <span>{s.sub}</span>
          </div>
        </div>
      </div>
      <div className="months">
        <div className="months__head">
          <output className="months__label">{label}</output>
          <span className="months__rank">{fill(d.seo.position, { n: rank })}</span>
        </div>
        <input
          type="range"
          min={0}
          max={RANK.length - 1}
          step={1}
          value={month}
          aria-label={d.seo.slider}
          aria-valuetext={`${label}. ${fill(d.seo.position, { n: rank })}`}
          style={{ "--fill": `${(month / (RANK.length - 1)) * 100}%` } as React.CSSProperties}
          onChange={(e) => {
            touched.current = true;
            setMonth(Number(e.target.value));
          }}
        />
        <p className="months__phase">{d.seo.phases[phaseOf(month)]}</p>
        <p className="demo__note">{d.seo.note}</p>
      </div>
    </div>
  );
}

// 21:00 — el teléfono -------------------------------------------------------------

function VoiceDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name, sector } = useBusiness();
  const [ask, setAsk] = useState("0");
  const s = d.sectors[sector];
  const talk = [s, d.voice.hours, d.voice.person][Number(ask)];
  return (
    <div className="demo demo--voice">
      <div className="call">
        <p className="call__status">
          <span className="call__wave" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </span>
          {d.voice.closed}
        </p>
        <Choice legend={d.voice.choose} options={d.voice.asks.map((label, i) => ({ id: String(i), label }))} value={ask} onChange={setAsk} />
        <div className="call__talk" aria-live="polite" key={ask}>
          <p className="call__line call__line--us">{fill(d.voice.greet, { name })}</p>
          <p className="call__line">{talk.ask}</p>
          <p className="call__line call__line--us">{talk.reply}</p>
          <div className="call__note">
            <p>{d.voice.noteTitle}</p>
            <p>{talk.note}</p>
          </div>
        </div>
        <p className="demo__note">{d.voice.disclaimer}</p>
      </div>
    </div>
  );
}

// 03:00 — la noche ---------------------------------------------------------------

function CareDemo() {
  const { t } = useI18n();
  const d = t.day;
  const { name } = useBusiness();
  return (
    <div className="demo demo--care">
      <ol className="watch">
        {d.care.log.map((entry) => (
          <li key={entry.time}>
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
