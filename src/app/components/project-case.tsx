import Link from "next/link";
import ParoleAppelee from "./parole-appelee";

/**
 * Case study card (28/08 task #51 audit SOTY). Passe des 3 lignes stub
 * a un vrai case study : contexte + role + stack + choix marquants +
 * resultat + CTA. Signature "portfolio pro" (vs galerie captures).
 *
 * 17/12 : le titre, l'accroche et les liens sont la priorite ; au
 * telephone, en scene, le detail attend qu'on l'appelle (ParoleAppelee).
 */
export default function ProjectCase({
  id,
  title,
  text,
  context,
  role,
  stack,
  highlights,
  outcome,
  labels,
  href,
  cta,
  detailHref,
  detailCta,
  newWindowLabel,
}: {
  id: string;
  title: string;
  text: string;
  context: string;
  role: string;
  stack: string;
  highlights: string;
  outcome: string;
  labels: { context: string; role: string; stack: string; highlights: string; outcome: string; appel: string; fermer: string };
  href: string;
  cta: string;
  detailHref?: string;
  detailCta?: string;
  newWindowLabel: string;
}) {
  return (
    <article className="projectCase" id={id}>
      {/* tabIndex -1 : le sommaire y pose le focus apres la glissade. */}
      <h2 tabIndex={-1}>{title}</h2>
      <p className="projectCaseText">{text}</p>
      <ParoleAppelee titre={title} appel={labels.appel} fermer={labels.fermer}>
        <dl className="projectCaseDetails">
          <dt>{labels.context}</dt>
          <dd>{context}</dd>
          <dt>{labels.role}</dt>
          <dd>{role}</dd>
          <dt>{labels.stack}</dt>
          <dd>{stack}</dd>
          <dt>{labels.highlights}</dt>
          <dd>{highlights}</dd>
          <dt>{labels.outcome}</dt>
          <dd>{outcome}</dd>
        </dl>
      </ParoleAppelee>
      <div className="projectCaseCtas">
        {detailHref && detailCta && (
          <Link href={detailHref} className="ctaButton ctaButtonPrimary">
            {detailCta}
          </Link>
        )}
        <a href={href} target="_blank" rel="noopener noreferrer" className="ctaButton">
          {cta}
          <span className="sr-only"> ({newWindowLabel})</span>
        </a>
      </div>
    </article>
  );
}
