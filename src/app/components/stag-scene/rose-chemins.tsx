"use client";

import { useEffect, useRef, type CSSProperties, type MutableRefObject } from "react";
import CardinalLink from "./cardinal-link";
import { usePiloteFenetre } from "./use-pilote-fenetre";
import { useDepliage } from "./use-depliage";
import { Etincelle, vaciller } from "./etincelle";
import { DIRECTION_COLOR_VIVID } from "./direction-colors";
import { ROSE, cibleDuFocus } from "@/lib/rose-chemins";
import { ORDRE_DU_SOLEIL } from "@/lib/depliage";
import type { Fenetre } from "@/lib/partition-texte";
import { getPath, type PageKey } from "@/lib/routes";
import type { Locale } from "../../../dictionaries";
import { allerAuProgres } from "./aller-au-progres";
import styles from "./rose-chemins.module.css";

/** Les noms des quatre pages, tels que l'en-tete les affiche. */
export type NomsDesChemins = { services: string; projects: string; contact: string; memoire: string };

const NOM: Partial<Record<PageKey, keyof NomsDesChemins>> = {
  services: "services",
  projets: "projects",
  contact: "contact",
  memoire: "memoire",
};

/**
 * LA ROSE DES CHEMINS (08/12, E1). La fin de l'accueil : le nom du Centre en
 * haut, et les quatre directions posees autour du cerf comme sur la planche
 * du codex (lib/rose-chemins). Elle remplace la cloture de l'accueil, qui ne
 * proposait qu'un seul chemin, l'Est. Une vraie navigation, nommee, lue apres
 * le recit ; pilotee par la meme fenetre que la cloture (la partition).
 */
export default function RoseChemins({
  locale,
  centre,
  label,
  noms,
  fenetre,
  progressRef,
  reducedMotionRef,
}: {
  locale: Locale;
  /** « Centre · Tlalxicco » : le lieu ou l'on se tient. */
  centre: string;
  /** Le nom du repere de navigation, pour le lecteur d'ecran. */
  label: string;
  noms: NomsDesChemins;
  fenetre: Fenetre;
  progressRef: MutableRefObject<number>;
  reducedMotionRef: MutableRefObject<boolean>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const volantsRef = useRef<HTMLDivElement>(null);
  usePiloteFenetre(ref, fenetre, progressRef, reducedMotionRef, { cacher: "opacite", actif: true });
  // La boussole se deplie (09/12, tranche 3) : ses quatre points viennent
  // se poser ici, dans la course du soleil (lib/depliage).
  useDepliage(ref, volantsRef, fenetre, progressRef, reducedMotionRef);

  // LE MOUVEMENT REDUIT (08/12). L'arc ne bouge pas, toute la pile de texte
  // est a l'ecran : la rose attend le bas de la page (la bande a moitie
  // visible), et la pile lui cede la place (globals.css, data-fin-atteinte).
  // Le mode vient de la preference systeme OU de la contemplation : il se lit
  // dans la ref, recopie a l'image, ecrit seulement quand il change.
  useEffect(() => {
    let image = 0;
    const recopier = () => {
      const el = ref.current;
      const reduit = reducedMotionRef.current ? "true" : "false";
      if (el && el.dataset.reduit !== reduit) el.dataset.reduit = reduit;
      image = requestAnimationFrame(recopier);
    };
    image = requestAnimationFrame(recopier);
    return () => cancelAnimationFrame(image);
  }, [reducedMotionRef]);
  // Le survol ou le focus clavier d'un chemin ranime son etincelle : le
  // signe que c'est touchable (lib/etincelle).
  useEffect(() => {
    const rose = ref.current;
    if (!rose) return;
    const ranimer = (e: Event) => {
      const lien = e.target instanceof Element ? e.target.closest("a") : null;
      if (!lien || !rose.contains(lien)) return;
      if (e instanceof PointerEvent && e.relatedTarget instanceof Node && lien.contains(e.relatedTarget)) return;
      if (e.type === "focusin" && !lien.matches(":focus-visible")) return;
      vaciller(lien.querySelector("[data-point]"), reducedMotionRef.current);
    };
    rose.addEventListener("pointerover", ranimer);
    rose.addEventListener("focusin", ranimer);
    return () => {
      rose.removeEventListener("pointerover", ranimer);
      rose.removeEventListener("focusin", ranimer);
    };
  }, [reducedMotionRef]);
  // AU CLAVIER (13/12, N4). La rose reste atteignable meme invisible (le
  // pilote ne la cache que par l'opacite) ; un chemin qui recoit le focus
  // avant qu'elle se voie mene a la fin du recit, ou elle se pose.
  useEffect(() => {
    const rose = ref.current;
    if (!rose) return;
    const descendre = (e: FocusEvent) => {
      if (!(e.target instanceof Element) || !e.target.matches("a:focus-visible")) return;
      const cible = cibleDuFocus(progressRef.current, reducedMotionRef.current, document.documentElement.dataset.finAtteinte === "true");
      if (cible !== null) allerAuProgres(cible);
    };
    rose.addEventListener("focusin", descendre);
    return () => rose.removeEventListener("focusin", descendre);
  }, [progressRef, reducedMotionRef]);
  useEffect(() => {
    const bande = document.querySelector("footer.siteFooter");
    if (!bande) return;
    const racine = document.documentElement;
    const observateur = new IntersectionObserver(([entree]) => {
      racine.dataset.finAtteinte = entree.isIntersecting ? "true" : "false";
    }, { threshold: 0.5 });
    observateur.observe(bande);
    return () => {
      observateur.disconnect();
      delete racine.dataset.finAtteinte;
    };
  }, []);
  return (
    <>
      <div ref={ref} className={styles.rose} data-bloc="cloture">
        <p className={styles.centre} aria-hidden="true">
          {centre}
        </p>
        <nav aria-label={label} data-rose="">
          <ul className={styles.liste}>
            {ROSE.map((chemin) => (
              <li key={chemin.page} className={styles[chemin.emplacement]}>
                <CardinalLink href={getPath(locale, chemin.page)} className={styles.chemin}>
                  <span className={styles.point} data-point={chemin.direction} aria-hidden="true">
                    <Etincelle couleur={DIRECTION_COLOR_VIVID[chemin.direction]} />
                  </span>
                  <span className={styles.nom} data-nom={chemin.direction}>{noms[NOM[chemin.page] ?? "services"]}</span>
                </CardinalLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div ref={volantsRef} className={styles.volants} aria-hidden="true">
        {ORDRE_DU_SOLEIL.map((direction) => (
          <span
            key={direction}
            className={styles.volant}
            data-volant={direction}
            style={{ "--couleur": DIRECTION_COLOR_VIVID[direction] } as CSSProperties}
          >
            <span className={styles.braise} />
            <Etincelle couleur={DIRECTION_COLOR_VIVID[direction]} />
          </span>
        ))}
      </div>
    </>
  );
}
