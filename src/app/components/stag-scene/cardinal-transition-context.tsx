"use client";

import gsap from "gsap";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { NEPANTLA_TIMING, enterOffset, exitOffset } from "@/lib/nepantla";
import { descendreVersLaNuit, garantirLeHaut, type ContexteDescente } from "@/lib/descente-nepantla";
import type { CardinalDirection } from "@/lib/direction";
import { moteurDefilement } from "../smooth-scroll";
import { SHADERS_WARM_EVENT, WARMUP_FALLBACK_MS, getWarmDirection } from "./shader-warmup";
import { demandeDeVoyage } from "@/lib/voyage-demande";
import { RANGS } from "@/lib/depart-du-monde";

/**
 * Contexte de la transition cardinale, refondu 03/09 (chantier
 * Nepantla, plan valide par Sylvain). La View Transitions API est
 * DEPOSEE : elle snapshotait la page entiere, donc le monde 3D
 * persistant (cerf + Piedra + montagnes) etait fige en screenshot et
 * glissait en double = le "hache". Desormais une timeline GSAP unique
 * orchestre tout le passage sur UNE horloge :
 *
 *  - le progress 0→1 lu en useFrame par StagModel (head-look) et
 *    OrbitCamera (whip pan) : inchange pour les consommateurs ;
 *  - la sortie du contenu DOM seul (la frame enregistree par
 *    NepantlaFrame), emporte par Ehecatl dans la direction cardinale,
 *    ease .in = le vent accelere ;
 *  - router.push au coeur du mouvement (fin de sortie, contenu hors
 *    ecran) : React swap les children pendant que la frame est
 *    invisible, le canvas ne s'arrete jamais ;
 *  - l'entree du nouveau contenu depuis le cote oppose, ease .out =
 *    il se pose. Declenchee par NepantlaFrame quand le pathname a
 *    reellement change (commit React garanti, plus de double-rAF ni
 *    de flushSync).
 *
 * Offsets et tempo viennent de lib/nepantla.ts (source unique, TDD).
 * Refs et pas state pour progress : useFrame tire a ~60fps.
 */

// Meme type que DirectionKey, sous son nom historique ; source lib/direction.ts.
export type { CardinalDirection };

// Vecteur cardinal en repère monde (X droite, Y haut, Z arrière).
// Le head-look du cerf pointe vers cerf.position + vector * dist.
export const CARDINAL_VECTORS: Record<CardinalDirection, [number, number, number]> = {
  jade: [0, 1, 0], // Centre = ciel (haut)
  dore: [1, 0.1, 0], // Est = droite, légère montée (aube)
  turquoise: [0, 0.1, 1], // Sud = derrière (vers Z+)
  cendre: [-1, 0.1, 0], // Ouest = gauche
  obsidienne: [0, 0.1, -1], // Nord = devant (vers Z-)
};

// Conservee pour les consommateurs existants (duree du progress).
export const TRANSITION_DURATION_MS = NEPANTLA_TIMING.progressDuration * 1000;

// Opacite du contenu pendant le glissement : il ne disparait pas en
// fondu (il SORT de l'ecran), juste attenue pour laisser la scene
// porter. Le jade (implosion sans deplacement) fond a zero.
const SLIDE_OPACITY = 0.3;

type TransitionState = {
  transitionDirection: CardinalDirection | null;
  transitionProgressRef: React.MutableRefObject<number>;
  startTransition: (direction: CardinalDirection, onComplete: () => void) => void;
  /** NepantlaFrame enregistre ici l'element qui porte le contenu de page. */
  registerFrame: (el: HTMLElement | null) => void;
  /** Appele par NepantlaFrame quand le pathname a change : joue l'entree. */
  completeArrival: () => void;
};

const CardinalTransitionContext = createContext<TransitionState | null>(null);

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** L'etat du defilement au moment ou on le regarde (voir descente-nepantla). */
function contexteDescente(): ContexteDescente {
  return {
    moteur: moteurDefilement.lenis,
    sansMoteur: (y) => window.scrollTo(0, y),
    defilement: window.scrollY,
    mouvementReduit: prefersReducedMotion(),
  };
}

export function CardinalTransitionProvider({ children }: { children: ReactNode }) {
  const [transitionDirection, setTransitionDirection] = useState<CardinalDirection | null>(null);
  const transitionProgressRef = useRef(0);
  const frameRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  // Direction en ref pour completeArrival (appele hors cycle React).
  const directionRef = useRef<CardinalDirection | null>(null);
  // Le clic arrive pendant un voyage (23/12, #253, lib/voyage-demande) : le
  // dernier l'emporte, il part a la fin du voyage en cours.
  const enAttenteRef = useRef<{ direction: CardinalDirection; onComplete: () => void } | null>(null);
  const startTransitionRef = useRef<(direction: CardinalDirection, onComplete: () => void) => void>(() => {});

  // Classe body pendant la transition : le CSS lit
  // `body.nahual-transitioning` pour couper les pointer-events le
  // temps du passage (l'opacite/transform sont desormais pilotes par
  // GSAP, plus par le CSS).
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle("nahual-transitioning", transitionDirection !== null);
    return () => {
      document.body.classList.remove("nahual-transitioning");
    };
  }, [transitionDirection]);

  const registerFrame = useCallback((el: HTMLElement | null) => {
    frameRef.current = el;
  }, []);

  const startTransition = useCallback((direction: CardinalDirection, onComplete: () => void) => {
    // Mode recit : nav seche immediate, aucun tween (le canvas est
    // cache, le voyage n'a rien a raconter ; et le CSS animation:none
    // du reading-mode ne couperait pas des styles inline GSAP).
    if (typeof document !== "undefined" && document.body.classList.contains("reading-mode")) {
      onComplete();
      return;
    }
    // Passage deja en cours : le meme, on ignore (double clic) ; un autre,
    // on le garde pour la fin de celui-ci.
    const decision = demandeDeVoyage(directionRef.current, direction);
    if (decision === "ignorer") return;
    if (decision === "attendre") {
      enAttenteRef.current = { direction, onComplete };
      return;
    }
    // La derniere action gagne (23/12, #250) : si l'adresse a change pendant
    // la sortie (une langue choisie, un retour en arriere), le voyage ne
    // pousse plus la sienne par-dessus le choix du visiteur.
    const depart = window.location.pathname;
    const arriver = () => {
      if (window.location.pathname !== depart) return;
      // Le cadre se vide AVANT le changement de route (29/12, #277) : sinon la
      // premiere image de la page d'arrivee se peint encore a 0,3.
      if (frameRef.current && !prefersReducedMotion()) gsap.set(frameRef.current, { opacity: 0 });
      onComplete();
    };
    directionRef.current = direction;
    setTransitionDirection(direction);
    transitionProgressRef.current = 0;

    /**
     * LA DESCENTE VERS LA NUIT (16/09, decision de Sylvain : « on doit
     * remonter absolument tout en haut lorsqu'on arrive sur une nouvelle
     * scene, sinon tout se joue lorsqu'on arrive »).
     *
     * Elle part AVEC le passage, pas a son terme : le defilement glisse
     * vers zero pendant que la camera fait son tour, donc l'ancienne
     * direction redescend vers sa nuit pendant le mouvement et la nouvelle
     * arrive a la sienne. Une remise a zero seche, elle, n'aurait pu
     * tomber qu'avant ou apres le commit, et les deux font clignoter (voir
     * lib/descente-nepantla).
     */
    descendreVersLaNuit(contexteDescente(), NEPANTLA_TIMING.exitDelay + NEPANTLA_TIMING.exitDuration);

    timelineRef.current?.kill();
    const tl = gsap.timeline();
    timelineRef.current = tl;

    // Horloge des consommateurs 3D (head-look, whip pan) : lineaire,
    // chacun met en forme avec sa propre cloche comme avant.
    tl.to(transitionProgressRef, {
      current: 1,
      duration: NEPANTLA_TIMING.progressDuration,
      ease: "none",
    }, 0);

    const frame = frameRef.current;
    if (frame && !prefersReducedMotion()) {
      const out = exitOffset(direction);
      tl.to(frame, {
        x: out.x * window.innerWidth,
        y: out.y * window.innerHeight,
        scale: out.scale,
        opacity: direction === "jade" ? 0 : SLIDE_OPACITY,
        duration: NEPANTLA_TIMING.exitDuration,
        ease: NEPANTLA_TIMING.exitEase,
        onComplete: arriver,
      }, NEPANTLA_TIMING.exitDelay);
    } else if (frame) {
      // Reduced motion (RGAA 13.6 / prefers-reduced-motion) : fondu
      // court, aucun deplacement.
      tl.to(frame, {
        opacity: 0,
        duration: NEPANTLA_TIMING.reducedFadeDuration,
        onComplete: arriver,
      }, 0);
    } else {
      // Pas de frame enregistree (garde-fou) : nav au meme moment.
      tl.call(arriver, [], NEPANTLA_TIMING.exitDelay + NEPANTLA_TIMING.exitDuration);
    }
  }, []);

  const playArrival = useCallback((direction: CardinalDirection) => {
    const frame = frameRef.current;

    const reset = () => {
      // Le filet : la glissade se fait interrompre par le remplacement du
      // contenu (mesure du 16/09 : elle s'arretait a 418 pixels sur 1 080).
      // L'invariant doit tenir meme quand elle echoue.
      garantirLeHaut(contexteDescente());
      timelineRef.current = null;
      transitionProgressRef.current = 0;
      directionRef.current = null;
      setTransitionDirection(null);
      const suite = enAttenteRef.current;
      enAttenteRef.current = null;
      if (suite) startTransitionRef.current(suite.direction, suite.onComplete);
    };
    // L'entree du contenu peut finir AVANT la fin du tour de camera
    // (progressDuration) : couper la timeline ici ferait sauter
    // l'orbite en plein vol. On laisse le voyage s'achever (il retombe
    // exactement sur la position de repos, 2π periodique) et on reset
    // a son terme.
    const finish = () => {
      const tl = timelineRef.current;
      if (tl && tl.isActive()) {
        tl.eventCallback("onComplete", reset);
      } else {
        tl?.kill();
        reset();
      }
    };

    if (!frame) {
      finish();
      return;
    }
    if (prefersReducedMotion()) {
      gsap.fromTo(frame, { opacity: 0 }, {
        opacity: 1,
        duration: NEPANTLA_TIMING.reducedFadeDuration,
        clearProps: "opacity,transform",
        onComplete: finish,
      });
      return;
    }
    const inn = enterOffset(direction);
    gsap.fromTo(frame, {
      x: inn.x * window.innerWidth,
      y: inn.y * window.innerHeight,
      scale: inn.scale,
      opacity: direction === "jade" ? 0 : SLIDE_OPACITY,
    }, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: NEPANTLA_TIMING.enterDuration,
      ease: NEPANTLA_TIMING.enterEase,
      // clearProps : aucun transform residuel apres le passage (un
      // transform sur la frame ferait d'elle le containing block des
      // position:fixed descendants).
      clearProps: "transform,opacity",
      onComplete: finish,
    });
  }, []);

  const completeArrival = useCallback(() => {
    const direction = directionRef.current;
    if (!direction) return; // nav directe (back/forward, URL) : rien a jouer.
    // Le commit a eu lieu : on redemande la descente pour ce qu'il en
    // reste, en glissant tant que le monde est encore en mouvement.
    descendreVersLaNuit(contexteDescente(), NEPANTLA_TIMING.enterDuration);
    // L'ARRIVEE CHAUFFEE (11/09) : le contenu n'entre qu'une fois les
    // programmes de la nouvelle direction compiles (shader-warmup), pour
    // que le premier rendu visible ne fige pas le fil principal en plein
    // mouvement. Secours partage, au cas ou la chauffe ne vient pas.
    // LE TEXTE APRES LE MONDE (29/12, #277) : le nouveau contenu, cache des la
    // fin de la sortie (il flottait a 0,3 sur l'ancien monde), n'entre qu'une
    // fois le foyer du monde d'arrivee pose (premier rang, depart-du-monde).
    const reduit = prefersReducedMotion();
    const entrer = () => (reduit ? playArrival(direction) : window.setTimeout(() => playArrival(direction), RANGS.foyer.finMs));
    if (getWarmDirection() === direction) {
      entrer();
      return;
    }
    let lance = false;
    const lancer = () => {
      if (lance) return;
      lance = true;
      window.removeEventListener(SHADERS_WARM_EVENT, onWarm);
      window.clearTimeout(secours);
      entrer();
    };
    const onWarm = (event: Event) => {
      if ((event as CustomEvent<{ direction?: string }>).detail?.direction === direction) lancer();
    };
    window.addEventListener(SHADERS_WARM_EVENT, onWarm);
    const secours = window.setTimeout(lancer, WARMUP_FALLBACK_MS);
  }, [playArrival]);

  useEffect(() => {
    startTransitionRef.current = startTransition;
  }, [startTransition]);

  const value = useMemo(
    () => ({ transitionDirection, transitionProgressRef, startTransition, registerFrame, completeArrival }),
    [transitionDirection, startTransition, registerFrame, completeArrival],
  );

  return (
    <CardinalTransitionContext.Provider value={value}>
      {children}
    </CardinalTransitionContext.Provider>
  );
}

/** Hook consommateur. Retourne null hors du Provider : les composants
 *  scène 3D (StagModel/OrbitCamera) peuvent tomber sans casser si le
 *  Provider n'a pas encore été monté. */
export function useCardinalTransition(): TransitionState | null {
  return useContext(CardinalTransitionContext);
}
