"use client";

// Contenido de cada página. Los textos salen del idioma de la ruta (ver
// LanguageProvider): cada idioma se exporta ya traducido.

import { withBase } from "@/lib/base";
import { useState, useSyncExternalStore } from "react";
import { Link, useI18n } from "@/lib/i18n";
import { useReveal } from "@/lib/reveal";
import { slugToProduct, type ServiceSlug } from "@/lib/pricing";
import { site } from "@/lib/site";
import { Demo } from "./day/demos";
import { Sky } from "./day/Sky";
import { DAY, momentOf } from "./day/sky";
import { BeliefArt } from "./BeliefArt";
import { CopyEmail } from "./CopyEmail";
import { whatsappHref } from "./Chrome";
import { SERVICE_GLYPHS } from "./glyphs";
import { ArrowDown, ArrowExternal, ArrowRight, Check } from "./icons";
import { FinalCTA, NextSteps } from "./sections";
import { Trace } from "./Trace";
import { WordReveal } from "./WordReveal";

// /servicios ----------------------------------------------------------------

type Card = { slug: string; kicker: string; title: string; body: string; cta: string };

/**
 * Un servicio: su hora, qué es y su dibujo. En /servicios va en fila y el
 * cielo de detrás pasa a su hora (data-hour); en «Otros servicios» de cada
 * ficha, en tarjeta.
 */
function SvcCard({ card, heading: Heading = "h2" }: { card: Card; heading?: "h2" | "h3" }) {
  const slug = card.slug as ServiceSlug;
  const { hour, at } = momentOf(slug);
  return (
    <Link href={`/servicios/${slug}`} className="svc-card tile" data-hour={at} data-spot>
      <time className="hour svc-card__hour" dateTime={hour}>
        {hour}
      </time>
      <span className="svc-card__copy">
        <Heading className="t-title">{card.title}</Heading>
        <span className="t-body svc-card__body">{card.body}</span>
        <span className="link-cta">
          {card.cta}
          <ArrowRight />
        </span>
      </span>
      <span className="svc-card__art">
        <Trace drawing={SERVICE_GLYPHS[slug]} size="xl" />
      </span>
    </Link>
  );
}

const byHour = (cards: Card[]) => DAY.map(({ slug }) => cards.find((c) => c.slug === slug)!);

export function ServiciosContent() {
  const { t } = useI18n();
  const page = t.servicePages.index;
  return (
    <>
      <div className="skyline">
        <Sky sun={0.75} tree={{ x: 0.77, base: 0.09, height: 0.62 }} fade={[0.001, 0.8]} />
        <section className="container page-head skyline__head" data-hour={5.4}>
          <WordReveal as="h1" className="t-hero" text={page.h1} onScroll={false} delay={0.1} />
          <p className="t-lead page-head__lead">{page.lead}</p>
        </section>
        <div className="container svc-cards" role="group" aria-label={page.eyebrow}>
          {byHour(page.cards).map((card) => (
            <SvcCard key={card.slug} card={card} />
          ))}
        </div>
      </div>
      {/* El método («Cómo trabajamos») vive en la portada: aquí solo el
          catálogo y el paso siguiente. */}
      <FinalCTA />
    </>
  );
}

// /servicios/<slug> -----------------------------------------------------------

type PlanCopy = { name: string; tagline: string; features: string[]; featured: boolean };

function Plan({ plan }: { plan: PlanCopy }) {
  const { t } = useI18n();
  return (
    <article className="plan tile" data-featured={plan.featured ? "" : undefined} data-spot>
      <header className="plan__head">
        <h3 className="t-title plan__name">{plan.name}</h3>
        {plan.featured ? <span className="plan__badge">{t.common.recommended}</span> : null}
      </header>
      <p className="t-body plan__tagline">{plan.tagline}</p>
      <ul className="plan__features">
        {plan.features.map((f, i) => (
          <li key={i}>
            <Check />
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * Ficha de servicio. Abre bajo el cielo de su hora, con el servicio
 * funcionando (day/demos): se prueba antes de leerlo.
 */
export function ServiceProductContent({ slug }: { slug: ServiceSlug }) {
  const { t } = useI18n();
  const page = t.servicePages[slugToProduct[slug]];
  const cards = t.servicePages.index.cards;
  const card = cards.find((c) => c.slug === slug)!;


  return (
    <>
      <div className="skyline">
        <Sky hour={momentOf(slug).at} sun={0.77} tree={{ x: 0.78, base: 0.09, height: 0.66 }} fade={[0.001, 0.7]} />
        <section className="container skyline__head svc-head">
          <nav aria-label="Breadcrumb" className="t-small crumbs">
            <ol>
              <li>
                <Link href="/servicios" className="link-underline">
                  {t.servicePages.index.eyebrow}
                </Link>
              </li>
              <li aria-current="page">{card.title}</li>
            </ol>
          </nav>
          <WordReveal as="h1" className="t-hero svc-h1" text={page.h1} onScroll={false} delay={0.1} />
          <p className="t-lead page-head__lead">{page.lead}</p>
          <div className="svc-head__actions">
              <Link href="/contacto" className="btn-primary">
                {t.cta}
                <ArrowRight />
              </Link>
              <a href="#planes" className="btn-ghost">
                {t.common.seePlans}
                <ArrowDown />
              </a>
          </div>
        </section>

        <section className="container svc-demo" aria-label={t.day.scenes[slug].title}>
          <Demo slug={slug} />
        </section>
      </div>

      <div className="svc-page">
        <section className="container svc-intro" aria-label={t.common.overview}>
          {page.intro.map((p, i) => (
            <p key={i} className={i === 0 ? "svc-intro__first" : "t-lead muted"}>
              {p}
            </p>
          ))}
        </section>

        <section className="container svc-row">
          <h2 className="t-title svc-row__label">{page.includesTitle}</h2>
          <ul className="svc-row__body svc-list tile">
            {page.includes.map((item, i) => (
              <li key={i}>
                <span className="svc-list__mark">
                  <Check size={16} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {page.report ? (
          <section className="container svc-row">
            <h2 className="t-title svc-row__label">{page.reportTitle}</h2>
            <p className="svc-row__body svc-report tile t-lead">{page.report}</p>
          </section>
        ) : null}

        {page.examples.length > 0 ? (
          <section className="container svc-row">
            <h2 className="t-title svc-row__label">{page.examplesTitle}</h2>
            <div className="svc-row__body">
              <p className="t-body muted svc-examples__lead">{page.examplesLead}</p>
              <div className="ex-cards">
                {page.examples.map((ex, i) => (
                  <a key={i} className="ex-card tile" href={withBase(ex.href)} target="_blank" rel="noopener noreferrer" data-spot>
                    <span className="ex-card__shot">
                      <img src={withBase(ex.href.replace(/\/$/, "") + ".webp")} alt="" width={960} height={600} loading="lazy" decoding="async" />
                    </span>
                    <span className="t-card ex-card__title">{ex.title}</span>
                    <span className="t-small muted">{ex.label}</span>
                    <ArrowExternal size={20} />
                  </a>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="container svc-plans" id="planes" aria-labelledby="plans-title">
          <header className="svc-plans__head">
            <h2 id="plans-title" className="t-display">
              {page.plansTitle}
            </h2>
            {/* El presupuesto es el mismo para todos los planes: se dice una vez. */}
            <div className="svc-plans__budget">
              <p className="t-card svc-plans__price">{t.common.customPrice}</p>
              <p className="t-small muted">{t.common.customPriceNote}</p>
            </div>
          </header>
          <div className="plans" data-count={page.plans.length}>
            {page.plans.map((plan, i) => (
              <Plan key={i} plan={plan} />
            ))}
          </div>
          <p className="t-small muted svc-plans__note">{page.plansNote}</p>
        </section>

        <section className="container svc-row svc-row--last">
          <h2 className="t-title svc-row__label">{page.faqTitle}</h2>
          <div className="svc-row__body faq">
            {page.faq.map((item, i) => (
              <details key={i} className="faq__item tile" open={i === 0}>
                <summary>{item.q}</summary>
                <p className="t-body muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section className="container other-svcs" aria-labelledby="other-title">
        <h2 id="other-title" className="t-display">
          {t.common.otherServices}
        </h2>
        <div className="other-svcs__list">
          {byHour(cards)
            .filter((c) => c.slug !== slug)
            .map((c) => (
              <SvcCard key={c.slug} card={c} heading="h3" />
            ))}
        </div>
      </section>

      <FinalCTA />
    </>
  );
}

// /estudio ------------------------------------------------------------------

export function EstudioContent() {
  const { t } = useI18n();
  const page = t.pages.estudio;
  const beliefs = useReveal<HTMLUListElement>({ selector: ".belief", y: 32, stagger: 0.12 });
  return (
    <>
      {/* El árbol de la marca, cerca y de noche. */}
      <div className="skyline">
        <Sky hour={26} sun={0.86} tree={{ x: 0.75, base: 0.1, height: 0.72 }} fade={[0.001, 0.6]} />
        <section className="container skyline__head">
          <WordReveal as="h1" className="t-hero" text={page.h1} onScroll={false} delay={0.1} />
          <p className="t-lead page-head__lead">{page.prose[0]}</p>
        </section>
      </div>
      <section className="section section--flush-top" aria-label={page.eyebrow}>
        <div className="container estudio__prose">
          <p className="estudio__first">{page.prose[1]}</p>
          <p className="t-lead muted">{page.prose[2]}</p>
        </div>
      </section>
      <section className="section band-violet beliefs" aria-labelledby="beliefs-title">
        <div className="container">
          <WordReveal as="h2" id="beliefs-title" className="t-hero" text={page.beliefsTitle} />
          <ul className="beliefs__list" ref={beliefs}>
            {page.beliefs.map((b, i) => (
              <li className="belief tile" key={i} data-spot>
                <span className="tile__art">
                  <BeliefArt index={i} />
                </span>
                <h3 className="t-title">{b.title}</h3>
                <p className="t-body muted">{b.body}</p>
              </li>
            ))}
          </ul>
          {/* Lo que creemos, aplicado: el método está en la portada. */}
          <div className="section-foot">
            <Link href="/#metodo" className="btn-ghost">
              {t.approach.link}
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}

// /contacto -----------------------------------------------------------------

type FormState = "idle" | "sending" | "sent" | "error";

// La URL no cambia mientras el formulario está montado: no hay a qué suscribirse.
const noopSubscribe = () => () => {};
const readDraft = () => new URLSearchParams(window.location.search).get("mensaje")?.slice(0, 2000) || null;

function ContactForm() {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // El asistente puede traer el mensaje ya escrito (/contacto?mensaje=…). Se
  // lee de la URL; en cuanto se escribe o se envía, manda lo escrito.
  const draft = useSyncExternalStore(noopSubscribe, readDraft, () => null);
  const [edited, setMessage] = useState<string | null>(null);
  const message = edited ?? draft ?? "";
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(""); // trampa para bots
  const [state, setState] = useState<FormState>("idle");
  const sending = state === "sending";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 45_000);
    setState("sending");
    try {
      const res = await fetch("/contacto.php", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, consent, company }),
      });
      if (!res.ok || (await res.json())?.ok !== true) throw new Error("request_failed");
      // reset() nativo: además de vaciar, olvida que los campos se tocaron y
      // así no aparecen marcados como inválidos tras un envío correcto.
      form.reset();
      setState("sent");
      setName("");
      setEmail("");
      setMessage("");
      setConsent(false);
    } catch {
      setState("error");
    } finally {
      window.clearTimeout(timeout);
    }
  }

  // El texto de reposo ya está en la columna izquierda; aquí solo el estado.
  const note = state === "sent" ? t.contactForm.sent : state === "error" ? t.contactForm.error : "";

  return (
    <div className="contact-frame tile">
      <form className="contact-form" onSubmit={onSubmit} aria-busy={sending}>
        <div className="contact-form__field">
          <label htmlFor="cf-name">{t.contactForm.name}</label>
          <input id="cf-name" name="name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={sending} />
        </div>
        <div className="contact-form__field">
          <label htmlFor="cf-email">{t.contactForm.email}</label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={sending} />
        </div>
        <div className="contact-form__field">
          <label htmlFor="cf-message">{t.contactForm.message}</label>
          <textarea id="cf-message" name="message" required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} disabled={sending} />
        </div>
        <fieldset className="contact-form__consent">
          <legend>
            {t.contactForm.consentLegend} <span aria-hidden="true">*</span>
          </legend>
          <label htmlFor="cf-consent">
            <input id="cf-consent" name="consent" type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={sending} />
            <span>
              {t.contactForm.consentText} {t.contactForm.consentMore}{" "}
              <Link href={t.contactForm.consentHref} className="link-underline">
                {t.contactForm.consentLink}
              </Link>
              .
            </span>
          </label>
        </fieldset>
        <input
          type="text"
          name="company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="contact-form__trap"
        />
        <div className="contact-form__footer">
          <button type="submit" className="btn-primary contact-form__submit" disabled={sending}>
            {sending ? t.contactForm.sending : t.contactForm.submit}
            {!sending ? <ArrowRight /> : null}
          </button>
          <p className="t-small contact-form__note" data-state={state} role="status" aria-live="polite">
            {note}
          </p>
        </div>
      </form>
    </div>
  );
}

export function ContactoContent() {
  const { t } = useI18n();
  const page = t.pages.contacto;
  return (
    <div className="skyline contacto-page">
      <Sky hour={6.3} sun={0.52} tree={{ x: 0.5, base: 0.07, height: 0.36 }} fade={[0.001, 0.5]} />
    <section className="container page-head contacto">
      <WordReveal as="h1" className="t-hero contacto__title" text={page.h1} onScroll={false} delay={0.1} />
      <div className="contact-grid">
        {/* Canales y qué pasa después; qué contarnos y que respondemos
            siempre ya lo dicen los pasos. */}
        <div className="contact-grid__copy">
          <p className="t-lead contacto__lead">{page.lead}</p>
          <div className="contact-grid__channels">
            <CopyEmail email={site.email} />
            <a href={whatsappHref(t.whatsapp.message)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              WhatsApp
              <ArrowExternal />
            </a>
          </div>
          <NextSteps heading="h2" />
        </div>
        <ContactForm />
      </div>
    </section>
    </div>
  );
}

// 404 -----------------------------------------------------------------------

export function NotFoundContent() {
  const { t } = useI18n();
  const page = t.pages.notFound;
  return (
    <section className="container page-head page-head--lit not-found">
      <div className="not-found__copy">
        <h1 className="t-display">{page.h1}</h1>
        <p className="t-lead muted page-head__lead">{page.lead}</p>
        <div className="not-found__actions">
          <Link href="/" className="btn-primary">
            {page.back}
            <ArrowRight />
          </Link>
          <Link href="/servicios" className="btn-ghost">
            {t.services.all}
            <ArrowRight />
          </Link>
        </div>
      </div>
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
    </section>
  );
}
