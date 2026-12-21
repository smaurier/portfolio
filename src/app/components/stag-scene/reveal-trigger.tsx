"use client";

import { useEffect, useRef } from "react";
import { useProgress } from "@react-three/drei";
import { decideCeremony } from "./foyer-decision";
import { SONDE } from "@/lib/sonde";
import { WARMUP_FALLBACK_MS } from "./shader-warmup";
import { abonnerChauffe, lireChauffe } from "./chauffe-store";
import { avancerVeille, veilleInitiale } from "@/lib/blocage-chargement";
import { avancerVeilleChauffe, veilleChauffeInitiale } from "@/lib/verite-pret";

/**
 * RevealTrigger / VeilOrchestrator (31/08 refonte event-driven).
 * Orchestre toute la sequence du voile en reagissant aux VRAIS
 * evenements DOM plutot qu'a des timers arbitraires :
 *
 *  1. animationend du dernier char de la traduction → pose
 *     `data-reveal-done="true"` sur le skeleton. Le CSS demarre alors
 *     la sequence post-reveal (dots + cercle + logo).
 *  2. animationend du dernier char du logo → sequence complete.
 *  3. useProgress atteint 100 (assets 3D charges) ET sequence complete
 *     → attend HOLD_MS puis pose `data-loaded="true"` sur <html>.
 *     Le voile fade out via CSS.
 *
 * Le voile ne peut plus fade out AVANT la fin de la sequence visible.
 * Retour Sylvain 31/08 : "faut pas mettre un delay mais plutot triger
 * l'affichage en fonction de l'affichage de la phrase". Meme principe
 * pour le fade out final : attendre le vrai signal de fin, pas un
 * minuteur.
 *
 * Fallbacks : chaque etape a un timer de secours pour ne pas bloquer
 * le voile indefiniment si un event manque (traduction vide, CSS
 * modifie, etc.).
 */

/** Duree de respiration entre la fin du logo et le fade out du voile. */
const HOLD_AFTER_SEQUENCE_MS = 300;

/** LA CHAUFFE DES SHADERS (11/09), LUE VIVANTE (21/12, lib/verite-pret).
 *  Le voile attend que tout ce qui sera vu soit compile et rendu a sa
 *  couche. Son secours ne compte plus 4 s depuis la fin du chargement (a
 *  trois images par seconde, il gagnait sur une chauffe qui avancait) : il
 *  s'ouvre si la chauffe ne bat plus depuis 4 s, ou au plafond, large, d'une
 *  chauffe qui ne conclut jamais. */
const CHAUFFE_SEUILS = { immobileMs: WARMUP_FALLBACK_MS, plafondMs: 20_000 };

/** LA SEULE PORTE SANS SECOURS (04/11). Les deux autres drapeaux de
 *  `tryPoseLoaded` ont leur minuteur ; `progress >= 100` n'en avait aucun, et
 *  une requete qui ne se resout jamais tenait le visiteur sans fin. Le
 *  pourquoi du seuil et de la forme : lib/blocage-chargement. */
const PROGRESS_STALL_MS = 15_000;

/** Foyer deja allume (visiteur qui revient dans la journee, cf lib/foyer) :
 *  aucune ceremonie, donc rien a attendre. Le voile reste le temps du vrai
 *  chargement et s'ouvre des que la scene est la. */
const HOLD_WHEN_HEARTH_LIT_MS = 120;

/** Fallback : si aucun animationend "translationCharReveal" ne remonte
 * dans ce delai, on marque quand meme la sequence pour ne pas bloquer. */
const REVEAL_FALLBACK_MS = 4000;

/** Fallback : si aucun animationend "logoCharReveal" ne remonte dans
 * ce delai APRES data-reveal-done, on marque quand meme la sequence. */
const SEQUENCE_FALLBACK_MS = 4000;

/** LA PORTE (16/09, idee de Sylvain). Le visiteur peut demander a entrer
 *  sans attendre la ceremonie. L'evenement saute la CHOREGRAPHIE, jamais le
 *  TRAVAIL : les trois portes de `tryPoseLoaded` restent, donc on n'entre
 *  jamais avant que les octets soient la et que les shaders soient
 *  compiles. Entrer dans une scene dont les programmes ne sont pas prets
 *  donnerait une scene qui saccade, ce qui est pire que d'attendre. */
export const ENTRER_EVENT = "nahual:entrer";

/**
 * « LE MONDE EST PRET, LA PORTE ATTEND » (16/09).
 *
 * Emis quand les ressources sont la et que la chauffe de la direction
 * courante a fini, donc AVANT que le visiteur ait clique « Entrer » : le
 * voile est encore leve, rien ne bouge a l'ecran, et personne n'attend quoi
 * que ce soit puisque c'est le visiteur qui tient la main.
 *
 * C'est le seul moment vraiment gratuit d'une visite, et c'est la qu'il faut
 * payer ce qui coute : le pre-montage de la direction suivante et ses
 * compilations. Avant, il tombait trois secondes APRES l'entree, c'est-a-dire
 * en plein premier defilement, et il y pesait des images de 117 ms.
 */
export const PRET_EVENT = "nahual:pret";

export default function RevealTrigger() {
  const { progress } = useProgress();
  const progressRef = useRef(progress);
  // Ecrit dans un effet et non pendant le rendu (react-hooks/refs) : le ref
  // n'est lu que dans des callbacks (timers, animationend) qui s'executent
  // apres la peinture, donc un tour de retard n'a aucun effet observable.
  // Declare AVANT l'effet principal pour que celui-ci voie deja la valeur.
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  const sequenceDoneRef = useRef(false);
  /** Le dernier essai de pose, pour l'effet sur `progress` plus bas. */
  const essayerRef = useRef<() => void>(() => {});

  useEffect(() => {
    const skeleton = document.querySelector<HTMLElement>(
      '[data-testid="piedra-skeleton"]',
    );
    if (!skeleton) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    let done = false;

    let veilleProgres = veilleInitiale(progressRef.current, Date.now());
    const ressourcesPretes = () => progressRef.current >= 100 || veilleProgres.bloque;

    // Le feu du foyer ne s'eteint jamais (08/09) : celui qui repasse dans
    // la journee trouve la maison deja allumee. Le voile est alors NU (la
    // Piedra tourne, le reste est masque en CSS par html[data-hearth]),
    // donc aucun animationend ne remontera jamais : on ne peut pas
    // attendre la sequence, il faut la declarer finie tout de suite.
    // La MEME decision que FoyerArrival, memorisee par chargement (12/09) :
    // lire l'attribut ici dependait de l'ordre de montage, et un foyer
    // declare allume APRES ce montage laissait attendre un animationend
    // qui ne viendrait jamais (voile ouvert par le secours de 6 s).
    const hearthLit = !decideCeremony();
    const holdMs = hearthLit ? HOLD_WHEN_HEARTH_LIT_MS : HOLD_AFTER_SEQUENCE_MS;

    // LE MONDE EST PRET (21/12) : constate UNE fois, sur l'etat vivant de la
    // chauffe, puis tenu. Ensuite le pre-montage de la direction suivante
    // (PRET_EVENT) recharge et recompile, mais pour plus tard : il ne doit
    // pas retenir le voile d'une page deja prete. PRET_EVENT, lui, ne part
    // que sur une chauffe VRAIMENT prete, jamais sur un secours : charger la
    // suite pendant que la page courante compile encore la suspendrait
    // (la chauffe s'arrete pendant tout chargement).
    let mondePret = false;
    let pretEmis = false;
    let veilleChauffe = veilleChauffeInitiale();
    const chauffePrete = () => {
      const chauffe = lireChauffe();
      veilleChauffe = avancerVeilleChauffe(
        veilleChauffe,
        { ressourcesPretes: ressourcesPretes(), battements: chauffe.battements },
        Date.now(),
        CHAUFFE_SEUILS,
      );
      return chauffe.pret || veilleChauffe.ouverte;
    };
    const tryPoseLoaded = () => {
      // Le monde est pret des que les ressources et la chauffe le sont,
      // qu'on soit entre ou non : c'est la fenetre de la porte. Une requete
      // bloquee (veille du chargement) n'aura jamais de chauffe : on entre.
      if (!mondePret && (veilleProgres.bloque || (ressourcesPretes() && chauffePrete()))) mondePret = true;
      if (!pretEmis && ressourcesPretes() && lireChauffe().pret) {
        pretEmis = true;
        window.dispatchEvent(new CustomEvent(PRET_EVENT));
      }
      if (SONDE) {
        (window as unknown as { __nahualVoile?: unknown }).__nahualVoile = { progress: progressRef.current, sequenceDone: sequenceDoneRef.current, warm: mondePret, done, chauffe: lireChauffe(), secours: veilleChauffe.ouverte };
      }
      if (done) return;
      if (mondePret && sequenceDoneRef.current) {
        done = true;
        timers.push(
          setTimeout(() => {
            document.documentElement.setAttribute("data-loaded", "true");
          }, holdMs),
        );
      }
    };

    const markSequenceDone = () => {
      if (sequenceDoneRef.current) return;
      sequenceDoneRef.current = true;
      tryPoseLoaded();
    };

    const markRevealDone = () => {
      if (skeleton.getAttribute("data-reveal-done") === "true") return;
      skeleton.setAttribute("data-reveal-done", "true");
      // A partir d'ici, la sequence post-reveal (dots + cercle + logo)
      // demarre en CSS. Le prochain animationend "logoCharReveal" du
      // dernier char du logo signalera la fin.
      const seqFallback = setTimeout(markSequenceDone, SEQUENCE_FALLBACK_MS);
      timers.push(seqFallback);
    };

    const onAnimEnd = (event: Event) => {
      const e = event as AnimationEvent;
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const idx = parseInt(el.style.getPropertyValue("--char-index") || "-1", 10);
      const total = parseInt(el.style.getPropertyValue("--char-count") || "0", 10);
      const isLastChar = total > 0 && idx === total - 1;
      if (!isLastChar) return;
      if (e.animationName.includes("translationCharReveal")) {
        markRevealDone();
      } else if (e.animationName.includes("logoCharReveal")) {
        markSequenceDone();
      }
    };

    if (hearthLit) {
      skeleton.setAttribute("data-reveal-done", "true");
      markSequenceDone();
    }

    // La chauffe previent quand son verdict change : le voile s'ouvre a
    // l'image ou tout est pret, pas a la prochaine reverification. L'etat
    // est lu, jamais un evenement passe : rien ne peut finir avant qu'on
    // ecoute (la course du 11/09, Contact sous CPU x4).
    const desabonner = abonnerChauffe(tryPoseLoaded);
    // Et une reverification periodique, idempotente : elle fait avancer les
    // deux veilles (chargement bloque, chauffe en panne).
    const veille = window.setInterval(() => {
      veilleProgres = avancerVeille(veilleProgres, progressRef.current, Date.now(), PROGRESS_STALL_MS);
      tryPoseLoaded();
    }, 500);

    // La porte : on marque la choregraphie comme finie, et c'est tout.
    // Le travail garde ses propres portes.
    const onEntrer = () => {
      markRevealDone();
      markSequenceDone();
    };
    window.addEventListener(ENTRER_EVENT, onEntrer);

    skeleton.addEventListener("animationend", onAnimEnd);
    // Fallback global : si la sequence texte ne signale jamais sa
    // fin (traduction vide, CSS change), on marque tout comme
    // fini pour ne pas bloquer le voile.
    const revealFallback = setTimeout(() => {
      markRevealDone();
      markSequenceDone();
    }, REVEAL_FALLBACK_MS);
    timers.push(revealFallback);
    // Idempotent, et necessaire au REMONTAGE de l'effet (rechargement a
    // chaud en dev) : les trois drapeaux peuvent deja etre vrais alors que le
    // minuteur de pose a ete efface par le nettoyage precedent ; sans cet
    // appel, rien ne repose jamais data-loaded (mesure du 11/09 : voile
    // leve, page jamais « chargee », sondes qui expirent).
    tryPoseLoaded();
    essayerRef.current = tryPoseLoaded;

    return () => {
      desabonner();
      window.removeEventListener(ENTRER_EVENT, onEntrer);
      skeleton.removeEventListener("animationend", onAnimEnd);
      timers.forEach(clearTimeout);
      window.clearInterval(veille);
      essayerRef.current = () => {};
    };
  }, []);

  // Reagit au changement de progress : quand les assets 3D finissent de
  // charger, on retente la pose (les autres portes ont leurs propres
  // declencheurs). Declare apres l'effet qui ecrit `progressRef`.
  useEffect(() => {
    essayerRef.current();
  }, [progress]);

  return null;
}
