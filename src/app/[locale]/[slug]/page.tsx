import type { Metadata } from "next";
import { toNahuatlNumeral } from "@/lib/nahuatl-numerals";
import { notFound } from "next/navigation";
import Link from "next/link";
import ObfuscatedEmail from "../../components/obfuscated-email";
import ShortcutsToggle from "../../components/shortcuts-toggle";
import XolotlCodexReader from "../../components/xolotl-codex-reader";
import CeQueLeMondeSait from "../../components/ce-que-le-monde-sait";
import AccessibiliteDemo from "../../components/accessibilite-demo";
import EchoScenePage from "../../components/stag-scene/echo-scene-page";
import type { DirectionKey } from "../../components/stag-scene/direction-colors";
import { getDictionary, isLocale, locales, type Locale, type Dictionary } from "../../../dictionaries";
import { pageKeys, slugs, getPageKeyFromSlug, type PageKey, getPath } from "../../../lib/routes";
import { renderWithNahuatl } from "../../../lib/nahuatl";
import { SITE_URL, SITE_NAME } from "../../../lib/seo";
import RevealOnScroll from "@/app/components/stag-scene/reveal-on-scroll";

// Depuis le 25/08 (cf memory project-nahual-da) : plus de fenêtre écho
// 320×320 par page : la scène 3D plein écran de la home est généralisée
// à Services/Projets/Contact/Mémoire via EchoScenePage. Depuis le
// 25/08 soir, chaque page porte sa direction (Codex Nahual section
// 03) : la couleur cible du fog + rim + nav emphasis change par page
// (Est/doré, Sud/turquoise, Ouest/cendre, Nord/obsidienne). Les
// enrichissements plus profonds (pose du cerf, densité de flore,
// ambiance) viendront quand nous les coderons (YAGNI).
const DIRECTION_BY_PAGE: Record<PageKey, DirectionKey> = {
  services: "dore",
  projets: "turquoise",
  contact: "cendre",
  memoire: "obsidienne",
  codex: "jade",
  mentionsLegales: "jade",
  planDuSite: "jade",
  accessibilite: "jade",
  confidentialite: "jade",
  credits: "jade",
};

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    pageKeys.map((key) => ({ locale, slug: slugs[key][locale] }))
  );
}

/**
 * generateMetadata (29/08 fix RGAA 8.6) : chaque page sous-slug avait
 * le title global "Nahual . studio de création" (dict.metadata.title
 * du layout parent), identique a la home. Non-conformite bloquante :
 * un utilisateur SR ou un lecteur d'onglets ne pouvait pas distinguer
 * les pages entre elles. Fix : injecter titre specifique par page,
 * format "${dict[key].title} · Nahual" (SITE_NAME = "Nahual").
 * Description reutilise dict.metadata.description pour cohesion SEO.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const key = getPageKeyFromSlug(locale, slug);
  if (!key) return {};
  const dict = getDictionary(locale);
  const pageTitle = dict[key].title;
  // L'IMAGE DE PARTAGE DE LA PAGE (13/09) : le layout pose explicitement
  // celle de l'accueil ; sans cette ligne, un lien vers Services montrerait
  // encore la carte du Centre. Chaque page pointe donc la sienne, generee
  // par `opengraph-image.tsx` de ce meme segment, dans sa direction.
  const ogUrl = `/${locale}/${slug}/opengraph-image`;
  return {
    title: `${pageTitle} · ${SITE_NAME}`,
    openGraph: {
      title: `${pageTitle} · ${SITE_NAME}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `${pageTitle} · ${SITE_NAME}` }],
    },
    twitter: {
      images: [ogUrl],
    },
  };
}

function ServicesPage({ locale, dict }: { locale: Locale; dict: Dictionary["services"] }) {
  return (
    <div className="contentPage">
      <RevealOnScroll />
      <h1>{dict.title}</h1>
      <p>{dict.intro}</p>

      <div className="serviceCard">
        <h2>{dict.webCard.title}</h2>
        <p>{dict.webCard.text}</p>
      </div>

      <div className="serviceCard">
        <h2>{dict.auditCard.title}</h2>
        <p>{dict.auditCard.text}</p>
        <p className="note">{dict.auditCard.note}</p>
      </div>

      <Link href={getPath(locale, "contact")} className="ctaButton">{dict.cta}</Link>
    </div>
  );
}

function ProjetsPage({ dict, locale, newWindowLabel }: { dict: Dictionary["projets"]; locale: Locale; newWindowLabel: string }) {
  const projetsSlug = slugs.projets[locale];
  return (
    <div className="contentPage">
      <RevealOnScroll />
      <h1>{dict.title}</h1>
      <p>{dict.intro}</p>

      <ProjectCase
        title={dict.nuada.title}
        text={dict.nuada.text}
        context={dict.nuada.context}
        role={dict.nuada.role}
        stack={dict.nuada.stack}
        highlights={dict.nuada.highlights}
        outcome={dict.nuada.outcome}
        labels={dict.labels}
        href="https://nuada-audit.netlify.app"
        cta={dict.nuada.cta}
        detailHref={`/${locale}/${projetsSlug}/nuada`}
        detailCta={dict.nuada.detail.readMoreCta}
        newWindowLabel={newWindowLabel}
      />

      <ProjectCase
        title={dict.kleyfrance.title}
        text={dict.kleyfrance.text}
        context={dict.kleyfrance.context}
        role={dict.kleyfrance.role}
        stack={dict.kleyfrance.stack}
        highlights={dict.kleyfrance.highlights}
        outcome={dict.kleyfrance.outcome}
        labels={dict.labels}
        href="https://kleyfrance.fr/"
        cta={dict.kleyfrance.cta}
        detailHref={`/${locale}/${projetsSlug}/kleyfrance`}
        detailCta={dict.kleyfrance.detail.readMoreCta}
        newWindowLabel={newWindowLabel}
      />

      <ProjectCase
        title={dict.synapse.title}
        text={dict.synapse.text}
        context={dict.synapse.context}
        role={dict.synapse.role}
        stack={dict.synapse.stack}
        highlights={dict.synapse.highlights}
        outcome={dict.synapse.outcome}
        labels={dict.labels}
        href="https://github.com/smaurier/claude-synapse"
        cta={dict.synapse.cta}
        detailHref={`/${locale}/${projetsSlug}/synapse`}
        detailCta={dict.synapse.detail.readMoreCta}
        newWindowLabel={newWindowLabel}
      />

      <ProjectCase
        title={dict.radar.title}
        text={dict.radar.text}
        context={dict.radar.context}
        role={dict.radar.role}
        stack={dict.radar.stack}
        highlights={dict.radar.highlights}
        outcome={dict.radar.outcome}
        labels={dict.labels}
        href="https://github.com/smaurier/radar-signaux"
        cta={dict.radar.cta}
        detailHref={`/${locale}/${projetsSlug}/radar`}
        detailCta={dict.radar.detail.readMoreCta}
        newWindowLabel={newWindowLabel}
      />

      <p>
        {dict.moreBefore}{" "}
        <a href="https://github.com/smaurier" target="_blank" rel="noopener noreferrer">
          {dict.moreLinkText}
          <span className="sr-only"> ({newWindowLabel})</span>
        </a>
        {dict.moreAfter}
      </p>
    </div>
  );
}

/**
 * Case study card (28/08 task #51 audit SOTY). Passe des 3 lignes stub
 * a un vrai case study : contexte + role + stack + choix marquants +
 * resultat + CTA. Signature "portfolio pro" (vs galerie captures).
 */
function ProjectCase({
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
  title: string;
  text: string;
  context: string;
  role: string;
  stack: string;
  highlights: string;
  outcome: string;
  labels: { context: string; role: string; stack: string; highlights: string; outcome: string };
  href: string;
  cta: string;
  detailHref?: string;
  detailCta?: string;
  newWindowLabel: string;
}) {
  return (
    <article className="projectCase">
      <h2>{title}</h2>
      <p className="projectCaseText">{text}</p>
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

function ContactPage({ dict, showEmailLabel, newWindowLabel }: { dict: Dictionary["contact"]; showEmailLabel: string; newWindowLabel: string }) {
  return (
    <div className="contentPage">
      <RevealOnScroll />
      <h1>{dict.title}</h1>
      <p>{dict.intro}</p>

      <ObfuscatedEmail className="ctaButton" placeholder={showEmailLabel} />
      <p className="note">{dict.note}</p>
      <p>
        {dict.linkedinBefore}{" "}
        <a href="https://www.linkedin.com/in/smaurier/" target="_blank" rel="noopener noreferrer">
          {dict.linkedinLinkText}
          <span className="sr-only"> ({newWindowLabel})</span>
        </a>
        {dict.linkedinAfter}
      </p>
    </div>
  );
}

// Chiffres romains : numérotation nahua codex sur les chapitres
// memoire (27/08 Codex S4). Signature "manuscrit numéroté" cohérente
// avec l'ontologie codex nahua (les codex historiques numéraient leurs
// pages en glyphes). Limité à Memoire (7 chapitres) : sur Services
// (2 offres) ou Projets (3 cases) ça ferait pédant.
function toRoman(n: number): string {
  const values = [10, 9, 5, 4, 1];
  const symbols = ["X", "IX", "V", "IV", "I"];
  let result = "";
  for (let i = 0; i < values.length; i++) {
    while (n >= values[i]) {
      result += symbols[i];
      n -= values[i];
    }
  }
  return result;
}

/**
 * Codex page (28/08 task #52 audit SOTY). Hub cosmogonique + about
 * incarne. Fusion en une seule page pour ne pas dedoubler About et
 * Codex : le cœur nahua etant justement l'unite entre la cosmologie
 * et la personne qui l'ecrit. Sections : cosmos (5 directions) +
 * totem (cerf Mazatl) + human (Sylvain) + family ([prenom], [prenom],
 * [prenom], cadre franco-mexicain) + respect (garde-fou appropriation)
 * + refs (inspirations, remerciements).
 */
function CodexPage({ dict, locale, phrases }: { dict: Dictionary["codex"]; locale: Locale; phrases: Dictionary["lab"]["loadingPhrases"] }) {
  return (
    <div className="contentPage codexPage">
      <XolotlCodexReader />
      <h1>{renderWithNahuatl(dict.title)}</h1>
      <p>{renderWithNahuatl(dict.intro)}</p>

      {/* Section Xolotl gardee en position naturelle (apres totem)
          dans le DOM, mais REMONTEE EN TETE via CSS order:-1 quand
          body.xolotl-witnessed:not(.xolotl-codex-read). Retour Sylvain
          30/08 : "on fait l'ordre conditionnel oui" : Xolotl en tete
          SEULEMENT pour le temoin actif (pas pour un user qui explore
          le codex sans avoir vu Xolotl). */}

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.cosmos.title)}</h2>
        <p>{renderWithNahuatl(dict.cosmos.text)}</p>
        <ul className="codexDirections">
          {dict.cosmos.directions.map((d) => (
            <li key={d.name}>
              <strong>{renderWithNahuatl(d.name)}</strong>
              <span>{renderWithNahuatl(d.text)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Les recits du Sud et du Nord (05/09, retour Sylvain « est-ce qu'on
          raconte bien l'histoire du nord et du sud dans le codex ? ») :
          Coatepec pour la page Projets, la descente au Mictlan pour la
          page Memoire, chacun relie au geste visible a l'ecran. */}
      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.huitztlampa.title)}</h2>
        <p>{renderWithNahuatl(dict.huitztlampa.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.mictlampa.title)}</h2>
        <p>{renderWithNahuatl(dict.mictlampa.text)}</p>
      </section>

      {/* Le recit de l'Ouest (06/09) : les Cihuateteo qui portent le soleil
          couchant, pour la page Contact. */}
      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.cihuatlampa.title)}</h2>
        <p>{renderWithNahuatl(dict.cihuatlampa.text)}</p>
      </section>

      {/* Le recit de l'Est (06/09) : le monde gele qui eclate au lever, pour
          la page Services. */}
      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.tlahuizcalpan.title)}</h2>
        <p>{renderWithNahuatl(dict.tlahuizcalpan.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.suns.title)}</h2>
        <p>{renderWithNahuatl(dict.suns.text)}</p>
        <ul className="codexDirections">
          {dict.suns.list.map((s) => (
            <li key={s.name}>
              <strong>{renderWithNahuatl(s.name)}</strong>
              <span>{renderWithNahuatl(s.text)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.ollin.title)}</h2>
        <p>{renderWithNahuatl(dict.ollin.text)}</p>
      </section>

      {/* Ce que le monde sait (14/09) : les valeurs vraies, calculees chez le
          visiteur, que le site gardait pour lui. */}
      <CeQueLeMondeSait labels={dict.monde} locale={locale} phrases={phrases} />

      {/* Le compte des destins (13/09) : la mecanique du jour du visiteur a
          sa page de Codex, avec sa correlation et son debat. */}
      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.tonalpohualli.title)}</h2>
        <p>{renderWithNahuatl(dict.tonalpohualli.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.entities.title)}</h2>
        <p>{renderWithNahuatl(dict.entities.text)}</p>
        <ul className="codexDirections">
          {dict.entities.list.map((e) => (
            <li key={e.name}>
              <strong>{renderWithNahuatl(e.name)}</strong>
              <span>{renderWithNahuatl(e.text)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.totem.title)}</h2>
        <p>{renderWithNahuatl(dict.totem.text)}</p>
      </section>

      <section className="codexSection codexSectionXolotl">
        <h2>{renderWithNahuatl(dict.xolotl.title)}</h2>
        <p>{renderWithNahuatl(dict.xolotl.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.human.title)}</h2>
        <p>{renderWithNahuatl(dict.human.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.family.title)}</h2>
        <p>{renderWithNahuatl(dict.family.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.respect.title)}</h2>
        <p>{renderWithNahuatl(dict.respect.text)}</p>
      </section>

      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.refs.title)}</h2>
        <p>{renderWithNahuatl(dict.refs.text)}</p>
      </section>

      {/* Sources (05/09, retour Sylvain « renvoyer aux vraies sources,
          consultables en ligne et en physique ») : chaque source a sa
          numerisation quand elle existe (liens verifies le 05/09) et
          son lieu ou son edition papier. */}
      <section className="codexSection">
        <h2>{renderWithNahuatl(dict.sources.title)}</h2>
        <p>{renderWithNahuatl(dict.sources.text)}</p>
        <ul className="codexDirections codexSources">
          {dict.sources.list.map((src) => (
            <li key={src.name}>
              <strong>{renderWithNahuatl(src.name)}</strong>
              <span>{renderWithNahuatl(src.text)}</span>
              {src.online.length > 0 && (
                <span className="codexSourceWhere">
                  {dict.sources.onlineLabel} :{" "}
                  {src.online.map((o, i) => (
                    <span key={o.url}>
                      {i > 0 && " · "}
                      <a href={o.url} target="_blank" rel="noopener noreferrer">
                        {o.label}
                      </a>
                    </span>
                  ))}
                </span>
              )}
              <span className="codexSourceWhere">
                {dict.sources.physicalLabel} : {renderWithNahuatl(src.physical)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/**
 * Legal page generic (28/08 retour Sylvain). Rend title + intro +
 * sections, chaque section a un titre + texte OU liens (plan du site).
 * Meme layout que Codex, sobre.
 */
type LegalSection =
  | { title: string; text: string }
  | { title: string; links: { label: string; href: string }[] };

function LegalPage({
  dict,
  topExtra,
}: {
  dict: { title: string; intro: string; sections: LegalSection[] };
  topExtra?: React.ReactNode;
}) {
  return (
    <div className="contentPage codexPage">
      <h1>{dict.title}</h1>
      <p>{dict.intro}</p>
      {topExtra}
      {dict.sections.map((section, i) => (
        <section key={i} className="codexSection">
          <h2>{section.title}</h2>
          {"text" in section && <p>{section.text}</p>}
          {"links" in section && (
            <ul className="codexDirections">
              {section.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function MemoirePage({ dict }: { dict: Dictionary["memoire"] }) {
  return (
    <div className="contentPage">
      <RevealOnScroll />
      <h1>{renderWithNahuatl(dict.title)}</h1>
      <p>{renderWithNahuatl(dict.intro)}</p>

      {dict.entries.map((entry, i) => (
        <div className="serviceCard memoireCard" key={entry.title}>
          <span className="cardIndex" aria-hidden>{toRoman(i + 1)}</span>
          <h2>{renderWithNahuatl(entry.title)}</h2>
          <p>{renderWithNahuatl(entry.text)}</p>
          {/* Epitaphe refletee (02/09, element C de la fiche Mictlampa) :
            * le reflet menteur de la carte dans le tezcatl. Inverse
            * verticalement, masque, et le miroir compte dans la langue
            * des morts (numeral nahuatl atteste, jamais une traduction
            * inventee). Decoratif : aria-hidden, rien de perdu pour les
            * lecteurs d'ecran. */}
          <span className="cardReflection" aria-hidden>
            {toNahuatlNumeral(i + 1)} · {entry.title}
          </span>
        </div>
      ))}

      {/* Crédit respectueux motifs cardinaux (28/08 option A) : l'ajout
        * de motifs iconographiques mésoaméricains sur le site nécessite
        * une mention explicite : évocation stylisée, pas reproduction,
        * hommage familial. Prévention appropriation culturelle. */}
      <p className="creditNote">{dict.creditNote}</p>
    </div>
  );
}

export default async function LocalizedPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  const key = getPageKeyFromSlug(locale, slug);
  if (!key) notFound();

  const fullDict = getDictionary(locale);

  let content: React.ReactNode;
  switch (key) {
    case "services":
      content = <ServicesPage locale={locale} dict={fullDict.services} />;
      break;
    case "projets":
      content = <ProjetsPage dict={fullDict.projets} locale={locale} newWindowLabel={fullDict.common.newWindow} />;
      break;
    case "contact":
      content = <ContactPage dict={fullDict.contact} showEmailLabel={fullDict.common.showEmail} newWindowLabel={fullDict.common.newWindow} />;
      break;
    case "memoire":
      content = <MemoirePage dict={fullDict.memoire} />;
      break;
    case "codex":
      content = <CodexPage dict={fullDict.codex} locale={locale} phrases={fullDict.lab.loadingPhrases} />;
      break;
    case "mentionsLegales":
      content = <LegalPage dict={fullDict.mentionsLegales} />;
      break;
    case "planDuSite":
      content = <LegalPage dict={fullDict.planDuSite} />;
      break;
    case "accessibilite":
      content = (
        <LegalPage
          dict={fullDict.accessibilite}
          topExtra={
            <>
              <ShortcutsToggle locale={locale} />
              {/* La page demontre avant de declarer (14/09, O2). */}
              <AccessibiliteDemo labels={fullDict.accessibilite.demo} />
            </>
          }
        />
      );
      break;
    case "confidentialite":
      content = <LegalPage dict={fullDict.confidentialite} />;
      break;
    case "credits":
      content = <LegalPage dict={fullDict.credits} />;
      break;
  }

  // BreadcrumbList JSON-LD (29/08 SEO pass v2) : aide Google a afficher
  // le fil d'Ariane dans les SERP, meme sur les pages sub.
  const pageUrl = `${SITE_URL}/${locale}/${slug}`;
  const homeUrl = `${SITE_URL}/${locale}`;
  const navLabel =
    key === "services" ? fullDict.common.nav.services :
    key === "projets" ? fullDict.common.nav.projects :
    key === "contact" ? fullDict.common.nav.contact :
    key === "memoire" ? fullDict.common.nav.memoire :
    key === "codex" ? fullDict.common.nav.codex :
    fullDict[key].title;
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl },
      { "@type": "ListItem", position: 2, name: navLabel, item: pageUrl },
    ],
  };

  const directionKey = DIRECTION_BY_PAGE[key];
  return (
    <EchoScenePage
      directionKey={directionKey}
      locale={locale}
      closure={fullDict.closure}
      seuil={fullDict.common.seuils[directionKey]} seuilNuit={(fullDict.common.seuilsNuit as Partial<Record<string, string>>)[directionKey]}
      sceneDescription={fullDict.common.sceneDescriptions[directionKey]}
      cantar={{ texts: fullDict.common.cantar, newWindow: fullDict.common.newWindow }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {content}
    </EchoScenePage>
  );
}
