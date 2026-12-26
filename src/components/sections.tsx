"use client";

// Secciones compartidas entre páginas.

import { useId, useRef } from "react";
import { Link, useI18n } from "@/lib/i18n";
import { useReveal } from "@/lib/reveal";
import { site } from "@/lib/site";
import { CopyEmail } from "./CopyEmail";
import { STEP_GLYPHS } from "./glyphs";
import { ArrowRight } from "./icons";
import { useStepWire } from "./StepWire";
import { Trace } from "./Trace";
import { WordReveal } from "./WordReveal";

/** Cierre de página: el contacto, con el sol del día siguiente asomando. */
export function FinalCTA() {
  const { t } = useI18n();
  return (
    <section className="final-cta" data-sky="dawn" aria-labelledby="cta-title">
      <span className="final-cta__sun" aria-hidden="true" />
      <div className="container final-cta__inner">
        <WordReveal as="h2" id="cta-title" className="t-hero final-cta__title" text={t.finalCta.title} />
        <div className="final-cta__contact">
          <p className="t-lead">{t.finalCta.lead}</p>
          <Link href="/contacto" className="btn-primary btn-primary--lg">
            {t.cta}
            <ArrowRight />
          </Link>
          <div className="final-cta__mail">
            <p className="t-small muted">{t.finalCta.mailLabel}</p>
            <CopyEmail email={site.email} />
          </div>
        </div>
        <NextSteps className="final-cta__next" />
      </div>
    </section>
  );
}

/** Qué pasa después de escribirnos: tres pasos unidos por un hilo y la disponibilidad. */
export function NextSteps({ className, heading: Heading = "h3" }: { className?: string; heading?: "h2" | "h3" }) {
  const { t } = useI18n();
  const list = useReveal<HTMLDivElement>({ selector: ".next-step", y: 20, stagger: 0.1 });
  const flow = useRef<HTMLDivElement>(null);
  useStepWire(flow, `wire${useId().replace(/[^\w-]/g, "")}`);
  return (
    <div className={`next-steps${className ? ` ${className}` : ""}`} ref={list}>
      <Heading className="t-label muted">{t.finalCta.nextTitle}</Heading>
      <div className="next-steps__flow" ref={flow}>
        <ol className="next-steps__list">
          {t.finalCta.next.map((step, i) => (
            <li className="next-step" key={i}>
              {STEP_GLYPHS[i] ? <Trace drawing={STEP_GLYPHS[i]} size="glyph" className="next-step__glyph" /> : null}
              <p className="next-step__title">{step.title}</p>
              <p className="t-small muted">{step.body}</p>
            </li>
          ))}
        </ol>
        {/* Encima de la lista: el pulso pasa por delante de los iconos. Lo dibuja useStepWire. */}
        <svg className="next-steps__wire" aria-hidden="true" focusable="false" />
      </div>
      <p className="t-small next-steps__availability">
        <span className="next-steps__pulse" aria-hidden="true" />
        {t.finalCta.availability}
      </p>
    </div>
  );
}
