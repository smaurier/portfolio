"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, EffectGroup, HueSaturation, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, type ToneMappingMode } from "postprocessing";
import { COURBE_EFFET, courbeOpaciteBureau } from "@/lib/courbe-tonale";
import { anticrenelage, lireModeAnticrenelage } from "@/lib/anticrenelage";
import { approachGrade, getGradeRig, type GradeRig } from "@/lib/direction-grade";
import { refletGrade } from "@/lib/reflet";
import { SONDE } from "@/lib/sonde";
import { refletStore } from "./reflet-store";
import { veilleStore } from "./veille-store";
import { useCardinalTransition } from "./cardinal-transition-context";
import { useAtmosphereHour } from "./use-atmosphere-hour";
import { useSceneRefs } from "./scene-refs-context";
import OllinShockwave from "./ollin-shockwave";
import NepantlaBlur from "./nepantla-blur";
import XiuhcoatlHeat from "./xiuhcoatl-heat";
import Patine from "./patine";

/**
 * Post-processing : retour de Sylvain le 18/08, après audit comparé à des
 * sites de référence (Lusion, cf Codex Nahual/memory project-nahual-da) :
 * le plus gros écart entre /lab et une expérience "haute facture" n'était
 * pas le nombre d'objets dans la scène (sol/montagnes/herbe ajoutés plus
 * tôt ce soir), mais l'absence totale de post-processing : tout tournait
 * en meshStandardMaterial par défaut, sans bloom/vignette/grade, ce qui se
 * lit comme une démo Three.js plutôt qu'une direction artistique.
 *
 * Effets volontairement sobres : le sujet doit rester lisible, l'effet ne
 * doit jamais devenir le sujet.
 * - Bloom : seuil de luminance modéré (pas de matériau emissive dans la
 *   scène pour l'instant : capte les zones déjà les plus lumineuses,
 *   spéculaires sur le cerf, fleurs rouges éclairées).
 * - Vignette : assombrit les bords, recentre l'œil sur le sujet : le
 *   levier le plus simple pour une lecture "cinématographique" plutôt que
 *   "capture d'écran d'un moteur 3D".
 * - ChromaticAberration et profondeur de champ : RETIREES le 08/12 (R1b),
 *   voir LA CHAINE ALLEGEE plus bas.
 *
 * Phase C cinématographie (28/08) : pendant le burst de transition
 * cardinale, Bloom.intensity boosté (l'aberration aussi, jusqu'au 08/12) en
 * bell curve. Signal cinéma renforcé synchro avec dolly caméra + FOV
 * shift (OrbitCamera) + head-look cerf (StagModel). Rester dans les
 * ordres de grandeur "sobres" (bloom max ~1.4, CA max ~0.002) : le
 * boost doit rester subtile SOTA cinéma, pas gimmick.
 */

const BLOOM_BASE = 0.6;
const BLOOM_BURST_ADD = 0.8;

/**
 * LA CHAINE ALLEGEE (08/12/2026, R1b du backlog).
 *
 * La profondeur de champ (28/08, refaite le 10/09) et l'aberration
 * chromatique (08/09) sont RETIREES. Juge par Sylvain sur planche, l'horloge
 * arretee, les cinq directions de nuit : au repos, l'image sans elles est
 * identique (luminance et hautes lumieres au centieme pres). Ce qu'on perd :
 * le « focus rack » qui montait en cloche pendant un passage cardinal ; le
 * flou de file Nepantla reste. Ce qu'on gagne, mesure a densite 2 sur
 * Projets : 416 -> 235 Mo de memoire graphique (Centre : 405 -> 225), et les passes
 * les plus lourdes de la chaine (cercle de confusion, flous proche et
 * lointain en pleine resolution).
 *
 * Le bloom RESTE : sans lui, le climax du Centre s'eteint (le mais perd sa
 * lueur, la luminance tombe de 62 a 59).
 */

/**
 * LE MULTI-ECHANTILLONNAGE SUIT LA DENSITE DE L'ECRAN (16/09).
 *
 * `multisampling={4}` etait pose en dur, et c'etait de loin le premier poste
 * de memoire graphique de tout le site. Mesure sur Projets, ecran de bureau,
 * en interceptant `createRenderbuffer` -- que le compteur de textures ne voit
 * PAS, d'ou des mois passes a regarder ailleurs :
 *
 *   densite 1 : 122 Mo de renderbuffers, dont 119 pour la chaine d'effets
 *   densite 2 : 478 Mo
 *
 * Quatre tampons plein ecran, deux en RGBA16F (huit octets le pixel) et deux
 * en profondeur 32 bits, multiplies par QUATRE echantillons. La densite les
 * quadruple encore, puisqu'elle double chaque cote.
 *
 * Or a densite 2 le navigateur sur-echantillonne deja : chaque pixel CSS est
 * rendu sur quatre pixels d'appareil, puis reduit a la presentation. C'est
 * exactement ce que fait un multi-echantillonnage, et le payer une seconde
 * fois ne rend pas les bords plus lisses, il double la facture. A densite 1,
 * en revanche, il n'y a pas de sur-echantillonnage, et une silhouette low
 * poly sans lissage s'escalierise franchement.
 *
 * D'ou la regle : quatre echantillons quand l'ecran n'en fournit pas, aucun
 * quand il en fournit. Le gain est le plus gros la ou la memoire l'est
 * aussi.
 */
// REMPLACEE le 08/12 (R2) : SMAA sous la densite 2 au lieu du MSAA 4, rien a
// partir de 2 (lib/anticrenelage). A densite 1,5, le MSAA tenait 308 Mo.

export default function PostFX() {
  // `gl.getPixelRatio()` et non `window.devicePixelRatio` : c'est la densite
  // REELLE de la toile, celle que le plafond du profil de qualite a decidee
  // (dpr={[1, dprCap]}), pas celle de l'ecran.
  const densite = useThree((s) => s.gl.getPixelRatio());
  // R2 (lib/anticrenelage) ; `?aa=` ne joue que dans un build de sonde.
  const aa = anticrenelage(densite, SONDE && typeof window !== "undefined" ? lireModeAnticrenelage(new URLSearchParams(window.location.search).get("aa")) : null);
  const bloomRef = useRef<{ intensity: number } | null>(null);
  const vignetteRef = useRef<{ darkness: number } | null>(null);
  const hueSatRef = useRef<{ saturation: number } | null>(null);
  const courbeRef = useRef<{ blendMode: { opacity: { value: number } } } | null>(null);
  const transition = useCardinalTransition();
  const refs = useSceneRefs();
  // Grade sur l'heure atmospherique (03/09 etage 3 Nepantla) : pendant
  // un passage cardinal, le grade traverse les heures intermediaires
  // du voyage du soleil, meme cadence de lissage que fog et rig.
  const hour = useAtmosphereHour();
  const gradeRef = useRef<GradeRig>({ ...getGradeRig(hour) });
  // SONDE DES EFFETS (08/12, R1b) : agir sur un effet en direct pour juger ce qu'il apporte.
  useEffect(() => {
    if (SONDE) (window as unknown as { __nahualPost?: unknown }).__nahualPost = { get bloom() { return bloomRef.current; } };
  }, []);

  useFrame(() => {
    // Grade par direction : snap si prefers-reduced-motion (meme
    // convention que fog/rig), sinon easing vers la cible.
    const gradeTarget = getGradeRig(hour);
    gradeRef.current = refs?.reducedMotionRef.current
      ? { ...gradeTarget }
      : approachGrade(gradeRef.current, gradeTarget, 0.06);
    // Le reflet (13/09, miroir lot 2) se compose par-dessus le grade de la
    // direction : couleurs rabattues, cadre ouvert, rien ne brille.
    const grade = refletGrade(gradeRef.current, refletStore.k);
    if (hueSatRef.current) {
      hueSatRef.current.saturation = grade.saturation;
    }
    // La courbe du bureau s'efface en face jour (08/12, L1, lib/courbe-tonale).
    if (courbeRef.current) {
      const o = courbeOpaciteBureau(refletStore.k);
      if (courbeRef.current.blendMode.opacity.value !== o) courbeRef.current.blendMode.opacity.value = o;
    }

    // Vignette breathing scroll (28/08 boite outil D) : vignette
    // darkness varie selon progress reveal-arc : plus forte en
    // penombre (0.9) relaxe au climax chemins reveles (0.65). Signature
    // "l'oeil s'ouvre progressivement au monde nahual". Le grade
    // directionnel s'ajoute par-dessus (Nord : cadre ferme).
    if (vignetteRef.current && refs) {
      const p = refs.progressRef.current;
      // L'acte de sortie (10/09, F2) : le cadre se ferme sur la fenetre qui
      // suit l'arc. C'est le « fondu » de l'arbitrage du 08/09, obtenu avec
      // la vignette qui existe deja plutot qu'avec un voile de plus.
      const sortie = refs.exitRef.current;
      // Le don de la veille (13/09) : au bout de 52 secondes, le cadre
      // s'ouvre encore, lentement. C'est tout ce qu'on voit ; le reste est
      // dans le son et dans le carnet.
      vignetteRef.current.darkness = 0.9 - p * 0.25 + grade.vignetteAdd + sortie * 0.3 - veilleStore.don * 0.16;
      // SONDE DU CADRE (16/09, chantier des passages). Meme motif que la
      // sonde de l'encre : une marche de luminance au commit de la route
      // restait inexpliquee alors que lumieres, brouillard, camera et
      // plancher de revelation etaient tous continus. Sans ces valeurs
      // sous les yeux, on ne peut qu'avoir un avis.
      if (SONDE) {
        (window as unknown as { __nahualCadre?: unknown }).__nahualCadre = {
          vignette: vignetteRef.current.darkness,
          arc: p,
          sortie,
          vignetteAdd: grade.vignetteAdd,
          saturation: grade.saturation,
          bloomScale: grade.bloomScale,
          bloom: bloomRef.current?.intensity ?? -1,
        };
      }
    }

    const p = transition ? transition.transitionProgressRef.current : 0;
    const active = !!transition && transition.transitionDirection !== null && p > 0;
    const bell = active ? Math.sin(p * Math.PI) : 0;

    if (bloomRef.current) {
      // Sound-reactive bloom (28/08 boite outil #3) : si audio level
      // dispo (window.__nahualAudioLevel pose par SoundDesign quand
      // unmuted), ajoute pulse proportionnel. Silencieux si mute.
      const audioLevel = typeof window !== "undefined"
        ? (window as unknown as { __nahualAudioLevel?: { current: number } }).__nahualAudioLevel?.current ?? 0
        : 0;
      // Pin face-a-face bloom boost (28/08 boite outil #6) : pendant
      // scrub pin, bloom monte de 0 a +1.5 = pic dramatique "regard
      // silencieux amplifie".
      const pinLevel = refs?.pinProgressRef.current ?? 0;
      // Le grade directionnel module l'ensemble (Nord : bloom sourd,
      // rien ne brille chez les morts sauf les lames).
      bloomRef.current.intensity = (BLOOM_BASE + bell * BLOOM_BURST_ADD + audioLevel * 0.6 + pinLevel * 1.5) * grade.bloomScale;
    }
  });

  return (
    <EffectComposer multisampling={aa.echantillons}>
      {aa.smaa && (
        <EffectGroup>
          <SMAA />
        </EffectGroup>
      )}
      {/* OllinShockwave (29/08) : onde de pression au pointerdown user,
          signature nahua "tremblement d'Ollin". En premier de la
          chaine : deforme la scene rendue AVANT le bloom, effet
          plus organique (le bloom prend la distortion
          en compte). Skip si prefers-reduced-motion ou reading-mode.

          EffectGroup OBLIGATOIRE (01/09) : @react-three/postprocessing
          3.1.1 (arrive avec la migration pnpm, ^3.0.5 resolvait avant
          en 3.0.5) fusionne les effets consecutifs dans une meme
          EffectPass et ne coupe qu'entre deux convolutions. Sans ce
          groupe, Ollin (transforme les UV) est fusionne avec DOF
          (convolution) : postprocessing jette "Effects that transform
          UVs are incompatible with convolution effects" et le canvas
          crashe (page blanche prod du 01/09 matin). EffectGroup isole
          Ollin dans sa propre passe, a sa position dans la chaine. */}
      <EffectGroup>
        <OllinShockwave />
      </EffectGroup>
      {/* Flou de file Nepantla (03/09 etage 2b) : pan blur horizontal
          pendant le voyage cardinal, net sur le cerf, intensite =
          vitesse de l'orbite. AVANT le bloom : le bloom eclaire
          l'image deja filee (physique d'un vrai pano rapide).
          EffectGroup obligatoire : 8 taps = convolution, interdit de
          fusionner avec Ollin qui transforme les UV (lecon 01/09). */}
      <EffectGroup>
        <NepantlaBlur />
      </EffectGroup>
      {/* Trainee chaude du xiuhcoatl (04/09, Sud) : l'air tremble derriere
          le serpent de feu (refraction fine, pas de fumee). Transforme les
          UV : EffectGroup obligatoire, comme Ollin. Muet quand il est
          absent (force 0, sortie immediate du shader). */}
      <EffectGroup>
        <XiuhcoatlHeat />
      </EffectGroup>
      {/* CE QUE LA CHAINE D'EFFETS COUTE, ET LES DEUX IMPASSES (16/09). Releve
       * d'AVANT le retrait de la profondeur de champ (voir LA CHAINE ALLEGEE).
       *
       * Mesure sur Projets, ecran de bureau a densite 2, en interceptant
       * `createTexture` et en lisant le FORMAT INTERNE de chaque cible au
       * contexte WebGL (les cibles sont en RGBA16F, donc huit octets le
       * pixel et non quatre : les compter a quatre divise le total par deux) :
       *
       *   389 Mo de textures en tout, dont
       *   79,2 Mo  les deux cibles masquee et lointaine de la profondeur de
       *            champ, en PLEINE resolution
       *   79,2 Mo  les deux tampons du composeur
       *   39,6 Mo  la cible d'entree du bloom, en pleine resolution
       *   39,6 Mo  la passe d'effets fusionnee
       *   59,4 Mo  trois profondeurs 32 bits plein ecran
       *
       * DEUX IMPASSES ESSAYEES ET MESUREES, pour qu'on ne les refasse pas :
       *
       *  - `resolutionScale={0.5}` sur le Bloom : aucun gain. La source de
       *    postprocessing le dit (BloomEffect.setSize) : cette echelle ne
       *    touche que `renderTarget`, que `mipmapBlur` n'utilise meme pas,
       *    tandis que `luminancePass.setSize(width, height)` recoit toujours
       *    la taille de BASE.
       *  - poser `luminancePass.resolution.scale` a la main par la ref :
       *    aucun gain non plus, la cible reste a 2880 x 1800.
       *
       * LE SEUL VRAI LEVIER QUI RESTE est `frameBufferType` sur le
       * composeur. Essaye et MESURE le 16/09, puis remis :
       *
       *   en octet non signe : 389,0 -> 266,9 Mo, soit 122 de moins
       *   bandes de quantification : AUCUNE difference mesurable. Sur une
       *     colonne de ciel de 160 pixels, au Nord (le degrade le plus
       *     sombre, donc le pire cas) 25 niveaux distincts contre 27, pires
       *     marches 6 contre 8 ; au Sud 21 contre 20, 3 contre 4.
       *
       * Ce n'est donc PAS la bande qui retient, c'est l'ecretage : en huit
       * bits, une source plus lumineuse que 1 est coupee, et le bloom perd
       * l'energie hors bande qui fait son halo. Or l'intensite du bloom et
       * l'emissif des cempasuchil ont ete regles a la mesure (09/09), et la
       * scene est trop evenementielle pour qu'on en tire deux captures
       * comparables. On ne troque pas 122 Mo, sur un ecran de bureau qui n'a
       * pas de probleme de memoire, contre un reglage de lumiere qu'on ne
       * sait pas verifier. A rouvrir le jour ou l'on saura figer la scene. */}
      <Bloom
        ref={bloomRef as never}
        intensity={BLOOM_BASE}
        luminanceThreshold={0.35}
        luminanceSmoothing={0.3}
        mipmapBlur
      />
      {/* Grade directionnel (01/09 etage 3) : saturation animee par
          useFrame selon la direction (0 partout sauf Nord -0.15,
          leçon Coco : l'air rabat les couleurs). Non-convolution :
          fusionne sans risque dans la passe Bloom/Vignette. */}
      {/* LA COURBE TONALE (08/12, L1) : la chaine force NoToneMapping sur le
          moteur, la courbe se pose donc ICI, apres les effets HDR (flou,
          bloom, aberration) et avant les reglages en sortie (teinte,
          vignette). Meme courbe que le moteur en eco : lib/courbe-tonale.
          En melange NORMAL, pas SRC (son defaut) : SRC ignore l'opacite
          (`return src;`), et l'opacite fait s'effacer la courbe en face jour. */}
      {COURBE_EFFET !== null && <ToneMapping ref={courbeRef as never} mode={COURBE_EFFET as ToneMappingMode} blendFunction={BlendFunction.NORMAL} />}
      <HueSaturation ref={hueSatRef as never} saturation={0} />
      <Vignette ref={vignetteRef as never} eskil={false} offset={0.25} darkness={0.85} blendFunction={BlendFunction.NORMAL} />
      {/* LA PATINE (08/12, R1a) : le lavis florentin de la face jour, sur
          l'image finie. Elle lit ses voisins (convolution) : son groupe. */}
      <EffectGroup>
        <Patine />
      </EffectGroup>
    </EffectComposer>
  );
}
