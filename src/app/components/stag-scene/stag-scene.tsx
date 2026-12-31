"use client";

import { PARTITION_CENTRE, type BlocCentre } from "@/lib/partition-texte";
import { renderWithNahuatl } from "@/lib/nahuatl";
import RevealText from "../reveal-text";
import Cantar, { type CantarTexts } from "../cantar";
import CardinalLink from "./cardinal-link";
import BlocEnFlux from "./bloc-en-flux";
import FadingBlock from "./fading-block";
import RoseChemins, { type NomsDesChemins } from "./rose-chemins";
import SceneStage from "./scene-stage";
import overlayStyles from "./scene-text-overlay.module.css";
import type { Dictionary, Locale } from "../../../dictionaries";
import JaugeRecit from "./jauge-recit";

export type HomeContent = {
  heroTitle: string;
  /** Qui, et quoi (08/12, E8) : la ligne de seuil de l'accueil. */
  heroLigne: string;
  heroCta: string;
  /** Le nom de la rose des chemins pour le lecteur d'ecran (08/12, E1). */
  roseLabel: string;
  aboutTitle: string;
  aboutText: string;
  githubCta: string;
  contactCta: string;
  /** Le nom de la liste des chapitres pour le lecteur d'ecran (09/12, E13). */
  chaptersLabel: string;
  /** Les quatre chiffres (10/12, E5) : le nom de la jauge, et l'invitation a descendre. */
  jaugeLabel: string;
  jaugeInvitation: string;
  /** Un chapitre sans phrase est un silence nomme : le III, titre nu (09/12, E13). */
  chapters: { kicker: string; line?: string }[];
};

/**
 * Consommateur home de SceneStage. Le layout scrollable et le contenu 3D
 * sont partagés (cf scene-stage.tsx, scene-content.tsx) ; cette page
 * n'apporte que son overlay HTML propre : chaque bloc de texte dans sa
 * fenetre de la partition du Centre (lib/partition-texte, 11/10) : hero a
 * l'arrivee, I, le chant, II, III qui nomme le silence, le silence du
 * climax, IV, la cloture. Les
 * pages écho (Services/Projets/Contact/Mémoire) suivent la
 * même structure, chacune avec son propre overlay HTML (cf memory
 * project-nahual-da, décision du 25/08 : plus de fenêtre 320×320, tout
 * le site partage la même scène plein écran).
 */
/** Les quatre chapitres (I, II, III titre seul, IV), dans l'ordre du dictionnaire. */
const CHAPITRES: readonly BlocCentre[] = ["chapitre-0", "chapitre-1", "chapitre-2", "chapitre-3"];

export default function StagScene({
  home,
  locale,
  closure,
  nav,
  realisationsHref,
  sceneDescription,
  cantar,
}: {
  home: HomeContent;
  locale: Locale;
  closure: Dictionary["closure"];
  /** Les noms des quatre pages, pour la rose des chemins. */
  nav: NomsDesChemins;
  /** Le chant du Centre (M4) : textes communs et libelle « nouvelle fenetre ». */
  cantar: { texts: CantarTexts; newWindow: string };
  /** L'appel de l'accueil mene aux realisations (10/12, E12) : la preuve d'abord. */
  realisationsHref: string;
  /** Conserve pour compat call-site (page.js passe encore contactHref).
   * Laisse en place le 11/10 (partition du texte) : aboutText, aboutTitle,
   * contactCta, githubCta ne sont plus utilises depuis la sortie du bloc
   * "A propos" le 29/08, mais leur retour sur la home est une question de
   * design, pas de nettoyage ; a trancher avec Sylvain. */
  contactHref?: string;
  /** Description poetique-immersive de la scene 3D pour les lecteurs
   * d'ecran (29/08 chantier a11y "SR enrichi"). Injectee en tete du
   * sr-only pour donner a l'utilisateur SR une image mentale
   * equivalente a la scene visuelle. */
  sceneDescription: string;
}) {
  return (
    <SceneStage
      overlay={({ progressRef, reducedMotionRef }) => (
        <>
        <main id="main" tabIndex={-1}>
          {/* Recit canonique pour lecteurs d'ecran (29/08 chantier
              a11y). Le tree accessibility est structure : description
              scene + h1 hero + section des trois chapitres, ordonnee.
              Toujours dans le flux, jamais cache par les FadingBlock
              scroll-driven qui vivent en aria-hidden ci-dessous. Le
              CTA reste dans le bloc visuel pour ne pas doubler le
              focus clavier. */}
          <div className="sr-only">
            <p>{renderWithNahuatl(sceneDescription, locale)}</p>
            <h1>{renderWithNahuatl(home.heroTitle, locale)}</h1>
            <p>{home.heroLigne}</p>
            {/* Un h2 par chapitre (23/12, #267 : c'etaient des <strong> en
                liste, et l'accueil n'avait aucun h2). */}
            <section aria-label={home.chaptersLabel}>
              {home.chapters.map((chapter, i) => (
                <div key={i}>
                  <h2>{chapter.kicker}</h2>
                  {chapter.line ? <p>{renderWithNahuatl(chapter.line, locale)}</p> : null}
                </div>
              ))}
            </section>
          </div>

          <FadingBlock progressRef={progressRef} reducedMotionRef={reducedMotionRef} fenetre={PARTITION_CENTRE.hero} nom="hero">
            {/* Textes du hero : deja lus via sr-only, aria-hidden pour
                eviter le doublon. Le CardinalLink reste focusable et
                cliquable pour tous (souris, clavier, SR focus mode). */}
            {/* Le hero tient en titre + ligne de seuil + appel (11/10, partition du
                texte) : le paragraphe sur Mazatl est parti, le Codex (totem,
                tonalpohualli) en disait deja chaque mot. C'etait deja le cas sur
                telephone depuis le 04/10 ; le bureau rejoint. Depuis le 08/12 (E8),
                la ligne de seuil dit qui et quoi, sur telephone aussi. */}
            <div aria-hidden="true">
              <RevealText as="h1" text={home.heroTitle} delayPerWord={50} pilote="fenetre" />
              <p className="seuilTete">{home.heroLigne}</p>
            </div>
            <div className={overlayStyles.links}>
              <CardinalLink href={realisationsHref} className={overlayStyles.cta}>
                {home.heroCta}
              </CardinalLink>
            </div>
          </FadingBlock>
          {/* Chapitres narratifs scroll-driven (28/08 task #63), chacun dans sa
              fenetre de la partition. aria-hidden : contenu equivalent deja
              dans le sr-only ci-dessus. Un chapitre sans phrase (le III) est
              un titre nu, sans carte : il nomme le silence (09/12, E13). */}
          {home.chapters.map((chapter, i) => {
            const nom = CHAPITRES[i];
            if (!nom) return null;
            const titreSeul = !chapter.line;
            return (
              <FadingBlock key={nom} progressRef={progressRef} reducedMotionRef={reducedMotionRef} fenetre={PARTITION_CENTRE[nom]} nom={nom}>
                <div aria-hidden="true" className={titreSeul ? overlayStyles.chapterTitreSeul : overlayStyles.chapter}>
                  <RevealText as="p" className={overlayStyles.chapterKicker} text={chapter.kicker} delayPerWord={30} pilote="fenetre" />
                  {chapter.line ? (
                    <RevealText as="p" className={overlayStyles.chapterLine} text={chapter.line} delayPerWord={35} pilote="fenetre" />
                  ) : null}
                </div>
              </FadingBlock>
            );
          })}
          <JaugeRecit label={home.jaugeLabel} chapitres={home.chapters.map((c) => c.kicker)} invitation={home.jaugeInvitation} />
        </main>
        </>
      )}
      closure={({ progressRef, reducedMotionRef }) => (
        /* LA SORTIE DU CENTRE (09/09), devenue la rose des chemins (08/12,
           E1) : un seul chemin, l'Est, la ou le chapitre IV promet « A toi
           de choisir ». Chaque lien declenche le voyage cardinal complet
           (NepantlaFrame, swingAzimuth). */
        <RoseChemins
          locale={locale}
          centre={closure.jade.cardinal}
          label={home.roseLabel}
          noms={nav}
          fenetre={PARTITION_CENTRE.cloture}
          progressRef={progressRef}
          reducedMotionRef={reducedMotionRef}
        />
      )}
    >
      {/* LE CHANT DU CENTRE (M4, 11/09). Le texte de la home vit dans
          l'overlay fixe ; le chant, lui, est dans le flux (le seul contenu
          des 300vh) et reste visible en mode lecture. Depuis le 11/10 il a
          sa fenetre dans la partition (0,32 -> 0,50) : un seul noeud, qui
          defile pendant sa tenue. Le nom accessible du chant est porte par
          la figure (cantar.tsx), sur les cinq pages. Un <aside> depuis le
          23/12 (#267) : hors de <main>, le chant vivait hors de tout repere. */}
      <aside className="cantarFlow">
        <BlocEnFlux fenetre={PARTITION_CENTRE.chant} nom="chant" deuxTemps>
          <Cantar direction="jade" locale={locale} texts={cantar.texts} newWindow={cantar.newWindow} />
        </BlocEnFlux>
      </aside>
    </SceneStage>
  );
}
