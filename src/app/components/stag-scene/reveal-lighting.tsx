"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, SRGBColorSpace, type DirectionalLight, type HemisphereLight, type Fog, type Object3D, type PointLight, type SpotLight } from "three";
import { EMBER_COLOR, EMBER_DISTANCE, freezeShadow, persistentLights, thawShadow } from "./persistent-lights";
import {
  getAmbientIntensity,
  getDirectionalIntensity,
  getFogColor,
  getRimColorBlend,
  FOG_JADE_TINT,
  type ColorRgb,
} from "@/lib/reveal-arc";
import { remapNorthArc } from "@/lib/direction-arc";
import { remapWestArc, westFogTint } from "@/lib/ouest-arc";
import { eastFogTint } from "@/lib/est-arc";
import { sunInTheWest } from "@/lib/arc-day";
import { TRAVERSEE_ALPHA, avancerFonduArc, fonduArcInitial, jourDuFondu, pDuFondu, type FonduArc } from "@/lib/arc-fondu";
import { frostStore } from "./frost-store";
import { approachFog, approachTint, fogSelonLaNuit, getFogRange, type FogRange, type FogTint } from "@/lib/direction-fog";
import { approachRig, getLightRig, rigAtArc, type LightRig } from "@/lib/direction-light";
import { alphaTraversee, useCurrentDirection } from "./use-current-direction";
import { useAtmosphereHour } from "./use-atmosphere-hour";
import { useSceneRefs } from "./scene-refs-context";
import { useTheme } from "../theme-store";
import { approachPapier, approachReflet, fogPaperFor, refletFogColorPapier, refletFogRange, refletK, refletLight, REFLET_PAPER } from "@/lib/reflet";
import { apresMidiIci } from "@/lib/heure-du-lieu";
import { consommerSaut, refletStore } from "./reflet-store";
import { nuitMobileStore } from "./nuit-mobile-store";
import { poserArc } from "./arc-store";
import { poserFondu } from "@/lib/presence-direction";
import { pasDeLuminosite } from "@/lib/scene-lum";
import { getSceneControls } from "../scene-controls-store";
import { poserHemisphere } from "@/lib/hemisphere";

/**
 * Lumière (+ brouillard, depuis le 20/08) de l'arc de reveal (palier 1, cf
 * memory project-nahual-da) : pénombre → prise de conscience → face-à-face
 * → chemins révélés, pilotée par la même progression de scroll que la
 * caméra (src/lib/reveal-arc.ts). Intensités/couleur appliquées via ref +
 * useFrame plutôt que prop/state React, même raison que OrbitCamera : ça
 * change à chaque frame de scroll.
 *
 * Le brouillard vivait avant dans stag-scene.tsx (couleur fixe #000000) :
 * déplacé ici : retour de Sylvain le 20/08 (intégrer le jade à la scène,
 * cf memory project-nahual-da : étude concurrentielle, piste "lueur
 * d'ambiance") : sa teinte fait maintenant partie du même système que
 * l'intensité lumineuse plutôt qu'un prop statique séparé.
 */
export default function RevealLighting({
  progressRef,
  fogTint,
  climaxRimColor,
}: {
  progressRef: MutableRefObject<number>;
  fogTint?: ColorRgb;
  climaxRimColor?: string;
}) {
  const ambientRef = useRef<HemisphereLight>(null);
  const directionalRef = useRef<DirectionalLight>(null);
  const fogRef = useRef<Fog>(null);
  // Les lumieres persistantes (11/09, voir persistent-lights) : montees ici
  // sur toutes les pages, pilotees par leurs composants de direction.
  const serpentRef = useRef<SpotLight>(null);
  const serpentTargetRef = useRef<Object3D>(null);
  const sunRef = useRef<SpotLight>(null);
  const sunTargetRef = useRef<Object3D>(null);
  const emberRef = useRef<PointLight>(null);
  const gl = useThree((s) => s.gl);
  const shadowPrimedRef = useRef(false);
  const dirShadowActiveRef = useRef(false);
  const serpentShadowActiveRef = useRef(false);
  useEffect(() => {
    persistentLights.serpent = serpentRef.current;
    persistentLights.serpentTarget = serpentTargetRef.current;
    persistentLights.sun = sunRef.current;
    persistentLights.sunTarget = sunTargetRef.current;
    persistentLights.ember = emberRef.current;
    return () => {
      persistentLights.serpent = null;
      persistentLights.serpentTarget = null;
      persistentLights.sun = null;
      persistentLights.sunTarget = null;
      persistentLights.ember = null;
    };
  }, []);
  const direction = useCurrentDirection();
  // Heure atmospherique (03/09 etage 3 Nepantla) : fog et rig lumiere
  // suivent l'heure traversee du voyage du soleil pendant un passage
  // cardinal (l'arc Nord, lui, reste sur la route : c'est une
  // mecanique de scroll d'identite, pas d'atmosphere).
  const hour = useAtmosphereHour();
  // LE REFLET (13/09, miroir fumant lot 2) : la face du monde, lue ici et
  // lissee une fois par image dans refletStore pour les autres machineries.
  const theme = useTheme();
  const sceneRefs = useSceneRefs();
  // Fog par direction (01/09, etage 1 sprint identites) : near/far
  // crossfadent vers la cible de la direction courante, meme cadence
  // que les ambiances cardinales (~800ms). Init sur la direction du
  // mount : pas de lerp-in depuis une valeur d'une autre page.
  const fogRangeRef = useRef<FogRange>({ ...fogSelonLaNuit(hour, getFogRange(hour), theme === "light" ? 1 : 0) });
  // Rig lumiere par direction (01/09, etage 2 sprint identites) : meme
  // logique de crossfade que le fog. Init sur la direction du mount.
  const lightRigRef = useRef<LightRig>({ ...getLightRig(hour) });
  // Teinte affichee du brouillard (16/09) : elle rejoint celle de la
  // direction par le meme easing que la portee. null tant que la
  // premiere image ne l'a pas posee.
  const fogTintRef = useRef<FogTint | null>(null);
  const papierRef = useRef<number | null>(null); // la part de papier du miroir, qui traverse (N20)
  // Fondu d'un arc a l'autre (16/09, voir arc-fondu) : l'arc de la route
  // ne bascule plus d'un coup, il traverse comme le reste de l'atmosphere.
  const fonduRef = useRef<FonduArc>(fonduArcInitial(direction));
  const rigColorScratch = useMemo(() => new Color(), []);

  // Palette pour tinter les lumières au climax (26/08, retour Sylvain
  // "on a de la couleur sur le cerf mais il faudrait aussi en prévoir
  // sur plusieurs faces du décor, la scène aussi devrait suivre le
  // même traitement"). Tinter les lumières fait porter la teinte
  // cardinale à TOUT le décor PBR (sol, montagnes, milpa, vines,
  // ocotillo, cempasúchils, flore de fond) via l'éclairage : pas
  // besoin de patcher chaque matériau.
  const whiteColor = useMemo(() => new Color(1, 1, 1), []);
  const cardinalColor = useMemo(() => new Color(climaxRimColor ?? "#00c078"), [climaxRimColor]);
  // Scratchs alloués une seule fois : mutés dans useFrame plutôt que
  // recréés à chaque tick (même pattern que rim-light climaxColorScratch).
  const ambientColorScratch = useMemo(() => new Color(), []);
  const paperColor = useMemo(() => new Color().setRGB(REFLET_PAPER.r / 255, REFLET_PAPER.g / 255, REFLET_PAPER.b / 255, SRGBColorSpace), []);
  const clearScratch = useMemo(() => new Color(), []);
  const clearKRef = useRef(-1);
  // Lu une fois : une visite ne traverse pas le midi.
  const apresMidiRef = useRef(false);
  useEffect(() => {
    apresMidiRef.current = apresMidiIci();
  }, []);
  const directionalColorScratch = useMemo(() => new Color(), []);

  // LA LUMINOSITE DE LA SCENE, PUBLIEE AU CSS (11/09). Les panneaux de texte
  // sont translucides (0,32 a 0,38 d'opacite, choix de Sylvain du 27/08 :
  // « trop lourds avec le contour marque »), et l'audit du 10/09 a trouve
  // six blocs sous 4,5:1, tous pour la meme raison : la scene s'eclaircit
  // derriere eux a mi-arc. Plutot que d'alourdir la nuit, le rig, qui
  // connait deja le jour de l'arc, le publie dans --scene-lum ; les panneaux
  // se densifient avec lui (globals.css). A l'Est, le gel est blanc avant
  // que le jour se leve : la glace compte comme du jour. Ecriture aux pas
  // visibles seulement (lib/scene-lum, B3 : chaque ecriture restyle la page).
  const sceneLumRef = useRef(-1);

  useFrame(() => {
    const rawP = progressRef.current;
    // Arc inverse au Nord (01/09, option A + arrivee, cf direction-arc) :
    // scroller = descendre le Mictlan, la lumiere baisse au lieu de
    // s'eveiller ; en toute fin, arrivalGlow porte le moment d'arrivee
    // violet (la lueur du puits s'intensifie et accueille).
    const north = direction === "obsidienne" ? remapNorthArc(rawP) : null;
    // Arc inverse a l'Ouest aussi (06/09, ouest-arc) : le soleil tombe, la
    // lumiere descend du clair au crepuscule.
    const west = direction === "cendre" ? remapWestArc(rawP) : null;
    // Le progres de lumiere vient de arc-day (09/09) : une seule table pour
    // les cinq directions, au lieu d'une chaine de ternaires par fichier.
    // ET IL TRAVERSE DEPUIS LE 16/09 (arc-fondu) : chaque direction lit le
    // meme defilement a sa facon, et cette lecture basculait d'un coup au
    // commit de la route pendant que la portee, le rig, la teinte et
    // l'heure traversaient tous proprement. L'arc etait le seul a sauter,
    // et comme il commande l'ambiante, la directionnelle et le plancher,
    // c'est lui qu'on voyait : Sud vers Ouest franchissait 50,7 de
    // luminance en une image. On n'easy pas le defilement, seulement la
    // BASCULE d'un arc a l'autre : une fois posee, la lecture suit la
    // molette sans retard.
    fonduRef.current = avancerFonduArc(fonduRef.current, direction, sceneRefs?.reducedMotionRef.current ? 1 : alphaTraversee());
    const p = pDuFondu(fonduRef.current, rawP);
    const jour = jourDuFondu(fonduRef.current, rawP);
    // Depose pour les autres lecteurs de l'arc (arc-store) : sans ca, le
    // plancher de revelation au curseur et la camera solaire relisaient
    // l'arc brut et sautaient au commit pendant que la lumiere traversait.
    poserArc(p, jour);
    // Et l'etat du fondu lui-meme (17/09) : les composants qui multipliaient
    // leur geste par un booleen de route y lisent desormais une PRESENCE, de
    // sorte qu'un monde s'en aille au lieu d'etre eteint.
    poserFondu(fonduRef.current.sortante, fonduRef.current.affichee, fonduRef.current.melange);
    const arrivalGlow = north?.arrivalGlow ?? 0;
    const blend = getRimColorBlend(p);
    // Crossfade du rig lumiere vers la direction courante (etage 2) :
    // snap direct si prefers-reduced-motion, meme convention que le fog.
    // Lune -> soleil (05/09) : le rig de la direction a un etat de nuit ; l'arc
    // de revelation l'emmene vers le jour (rigAtArc, identite pour les autres).
    const sc = getSceneControls();
    // L'HEURE DU LIEU (13/09, lib/heure-du-lieu) : hors contemplation, le
    // soleil de la page suit le cote du midi ou se trouve le visiteur. En
    // contemplation, c'est l'heure de Tenochtitlan qui commande (05/09).
    const rigTarget = rigAtArc(getLightRig(hour), jour, sunInTheWest(direction, sc.cinematic ? sc.cinematicAfternoon : apresMidiRef.current));

    {
      const frozen = frostStore.active ? frostStore.state.frost : 0;
      const lum = Math.min(1, Math.max(jour, direction === "dore" ? frozen * 0.8 : 0));
      const pas = pasDeLuminosite(lum);
      if (pas !== sceneLumRef.current) document.documentElement.style.setProperty("--scene-lum", (sceneLumRef.current = pas).toFixed(2));
    }
    lightRigRef.current = sceneRefs?.reducedMotionRef.current
      ? { ...rigTarget }
      : approachRig(lightRigRef.current, rigTarget, alphaTraversee());
    const rig = lightRigRef.current;
    // La part de reflet saute sous mouvement reduit et au passage du miroir
    // (28/12, #276, reflet-store) ; sinon la meme cadence que le rig.
    refletStore.k = sceneRefs?.reducedMotionRef.current || consommerSaut(theme)
      ? refletK(theme)
      : approachReflet(refletStore.k, refletK(theme), TRAVERSEE_ALPHA);
    const reflet = refletLight(refletStore.k);
    // LE CIEL VIDE (13/09) : la ou rien n'est dessine, la chaine d'effets
    // sort un noir OPAQUE (mesure : alpha 255 dans le ciel, quel que soit
    // l'alpha de clear), le sol CSS ne se voit donc jamais a travers le
    // canvas. Invisible la nuit (noir sur noir), faux dans le miroir : la
    // couleur de clear suit la face, du noir au papier, opaque.
    if (refletStore.k !== clearKRef.current) {
      clearKRef.current = refletStore.k;
      clearScratch.setRGB(0, 0, 0).lerp(paperColor, refletStore.k);
      gl.setClearColor(clearScratch, 1);
    }
    rigColorScratch.set(rig.color);
    if (ambientRef.current) {
      ambientRef.current.intensity = getAmbientIntensity(p) * rig.ambientScale * reflet.ambientScale * nuitMobileStore.ambiant;
      // Tint ambient 65% (28/08 recalibré après boost raté à 100% : trop d'ambient
      // teinté coloriait le cerf ENTIER uniformément via l'éclairage global,
      // contradictoire avec l'objectif "cerf sobre témoin"). 65% laisse assez de
      // lumière blanche résiduelle pour que les matériaux gardent leurs couleurs
      // natives, cardinal se lit dans les tons moyens. Base de l'hémisphère (L2).
      ambientColorScratch.copy(whiteColor).lerp(cardinalColor, blend * 0.15);
      // Dans le miroir, l'ambiante prend la teinte du papier.
      if (reflet.paperMix > 0) ambientColorScratch.lerp(paperColor, reflet.paperMix);
      poserHemisphere(ambientColorScratch, refletStore.k, ambientRef.current.color, ambientRef.current.groundColor);
    }
    if (directionalRef.current) {
      // arrivalGlow : la lueur du puits s'intensifie a l'arrivee au
      // Chicunamictlan (moment violet de fin, distinct de l'eveil home).
      directionalRef.current.intensity =
        getDirectionalIntensity(p) * rig.directionalScale * reflet.directionalScale + arrivalGlow * 0.85;
      // Directional 45% (recalibré 28/08 depuis 75%) : la
      // directionnelle porte les hautes lumières : trop teintée elle
      // colore les crêtes cerf+décor uniformément, 45% laisse un
      // éclairage principal quasi-blanc qui préserve la lecture
      // "cerf brun mystique".
      directionalColorScratch.copy(whiteColor).lerp(cardinalColor, blend * 0.1);
      // Teinte rig par-dessus la logique historique : colorMix dose la
      // couleur de la source diegetique (0 partout sauf Nord : la lueur
      // froide du puits #8a7fb0, contre-jour Mictlampa).
      directionalColorScratch.lerp(rigColorScratch, rig.colorMix);
      // A l'arrivee, la lueur vire au violet obsidienne franc.
      if (arrivalGlow > 0) directionalColorScratch.lerp(cardinalColor, arrivalGlow * 0.6);
      directionalRef.current.color.copy(directionalColorScratch);
      directionalRef.current.position.set(rig.position[0], rig.position[1], rig.position[2]);
      // L'OMBRE INVARIANTE (11/09, voir persistent-lights) : castShadow ne
      // bascule plus par direction, il est dans la cle des programmes ; c'est
      // la passe de profondeur qu'on gele hors du Sud, carte videe. A la
      // premiere image, un rendu de chaque carte pour qu'elle existe.
      const shadows = !sceneRefs?.reducedMotionRef.current && (sceneRefs?.perfProfile.shadows ?? true);
      const dl = directionalRef.current;
      const sp = serpentRef.current;
      if (dl.castShadow !== shadows) dl.castShadow = shadows;
      if (sp && sp.castShadow !== shadows) sp.castShadow = shadows;
      if (shadows) {
        if (!shadowPrimedRef.current) {
          shadowPrimedRef.current = true;
          dl.shadow.needsUpdate = true;
          dirShadowActiveRef.current = true;
          if (sp) {
            sp.shadow.needsUpdate = true;
            serpentShadowActiveRef.current = true;
          }
        } else {
          // L'etat ne bascule que si le gel a REELLEMENT eu lieu (14/09) :
          // une carte d'ombre jamais rendue ne se gele pas, sinon elle
          // n'existera jamais et le pilote refusera de tracer tout ce qui
          // recoit une ombre. Voir freezeShadow.
          const wantDir = hour === "turquoise";
          if (wantDir !== dirShadowActiveRef.current) {
            if (wantDir) {
              dirShadowActiveRef.current = true;
              thawShadow(dl);
            } else if (freezeShadow(gl, dl)) {
              dirShadowActiveRef.current = false;
            }
          }
          const wantSerpent = persistentLights.serpentShadowWanted;
          if (sp && wantSerpent !== serpentShadowActiveRef.current) {
            if (wantSerpent) {
              serpentShadowActiveRef.current = true;
              thawShadow(sp);
            } else if (freezeShadow(gl, sp)) {
              serpentShadowActiveRef.current = false;
            }
          }
        }
      }
    }
    if (fogRef.current) {
      // A l'Ouest, la teinte suit le crepuscule (abricot -> mauve), pas la page.
      // A l'Est (06/09), la brume passe du bleu gele au rouge de l'aube puis a l'or.
      const cibleTeinte = west
        ? westFogTint(west.dusk)
        : direction === "dore"
          ? eastFogTint(rawP)
          : (fogTint ?? FOG_JADE_TINT);
      // LA TEINTE PASSE COMME LA PORTEE (16/09, voir approachTint). Elle
      // basculait d'un coup au commit de la route : Sud vers Ouest sautait
      // de 20 a 72 de luminance en une image (mesure du 15/09). Desormais
      // elle traverse, et c'est le passage cardinal lui-meme qu'on
      // regarde : deux secondes de tour de camera pendant lesquelles la
      // lumiere d'une direction devient celle d'une autre.
      // Premiere image : on se pose sur la cible (jamais de fondu depuis une teinte
      // d'aucune direction). Mouvement reduit : snap direct, comme la portee.
      const teintePrecedente = fogTintRef.current;
      fogTintRef.current =
        teintePrecedente && !sceneRefs?.reducedMotionRef.current
          ? approachTint(teintePrecedente, cibleTeinte, alphaTraversee())
          : { ...cibleTeinte };
      const fogHex = getFogColor(p, fogTintRef.current);
      papierRef.current = sceneRefs?.reducedMotionRef.current ? fogPaperFor(direction) : approachPapier(papierRef.current, fogPaperFor(direction), alphaTraversee());
      if (refletStore.k > 0) {
        // Dans le miroir, la brume est du papier qui garde un souvenir de la direction ; sa part traverse (N20).
        const m = refletFogColorPapier(hexToRgb255(fogHex), refletStore.k, papierRef.current);
        fogRef.current.color.setRGB(m.r / 255, m.g / 255, m.b / 255, SRGBColorSpace);
      } else {
        fogRef.current.color.set(fogHex);
      }
      // Densite par direction : snap direct si prefers-reduced-motion
      // (RGAA 13.6, meme convention que le crossfade des ambiances),
      // sinon easing exponentiel vers la cible.
      const target = fogSelonLaNuit(hour, getFogRange(hour), refletStore.k); // l'Ouest de nuit s'ouvre (DA-19)
      fogRangeRef.current = sceneRefs?.reducedMotionRef.current
        ? { ...target }
        : approachFog(fogRangeRef.current, target, alphaTraversee());
      // Dans le miroir, le monde se dissout plus pres (un dessin sur amate).
      const range = refletFogRange(fogRangeRef.current, refletStore.k);
      fogRef.current.near = range.near;
      fogRef.current.far = range.far;
    }
  });

  return (
    <>
      {/* near/far au-delà de l'orbite caméra (radius max 9) : le fog ne
       * doit jamais assombrir la scène proche, seulement l'horizon :
       * inchangé depuis stag-scene.tsx, seule la couleur bouge désormais. */}
      <fog ref={fogRef} attach="fog" args={["#000000", 10, 34]} />
      <hemisphereLight ref={ambientRef} position={[0, 1, 0]} />
      {/* Ombres (05/09) : projetees au Sud seulement (castShadow pilote par
       * useFrame), frustum ortho sur la scene proche (le cerf, la Piedra,
       * les epines).
       *
       * CARTE 1024, ET VSM (16/09). Le type d'ombre est passe en VSM
       * (persistent-scene) : il floute la carte par une passe separable, donc
       * la resolution n'a plus a porter la douceur. 2048 en VSM aurait pris
       * trois textures de 16 Mo ; 1024 en prend trois de 4, soit MOINS que
       * les deux de 16 du PCF d'avant.
       *
       * `radius` et `blurSamples` sont la vraie commande de la douceur :
       * c'est la largeur du flou, en texels de la carte, et le nombre
       * d'echantillons de la passe.
       *
       * `bias` retombe a zero : en VSM la variance repond a l'acne toute
       * seule, et un biais negatif y fabrique des FUITES DE LUMIERE au
       * contact, ce qui est exactement le defaut qu'on ne veut pas sous un
       * cerf pose au sol. `normalBias` reste, il ne fuit pas. */}
      <directionalLight
        ref={directionalRef}
        position={[4, 6, 4]}
        shadow-mapSize={[1024, 1024]}
        shadow-radius={3}
        shadow-blurSamples={10}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={0}
        shadow-normalBias={0.03}
      />
      {/* Lumieres persistantes (11/09) : serpent (Sud), soleil (Est), braise de Xolotl (Nord) ;
       * intensite zero hors de leur direction, les programmes ne changent pas. Flou VSM a 10 comme
       * la lumiere principale (08/12) : la variante a 8 compilait en plein geste, a la frappe. */}
      <spotLight
        ref={serpentRef}
        color="#ff7a1a"
        intensity={0}
        distance={16}
        decay={2}
        angle={1.05}
        penumbra={0.7}
        shadow-mapSize={[512, 512]}
        shadow-blurSamples={10}
        shadow-bias={-0.0005}
        shadow-normalBias={0.05}
        shadow-camera-near={0.5}
        shadow-camera-far={45}
      />
      <object3D ref={serpentTargetRef} />
      <spotLight ref={sunRef} color="#ffd9a0" intensity={0} distance={40} angle={0.26} penumbra={0.7} decay={1.2} />
      <object3D ref={sunTargetRef} position={[0, 0.9, 0]} />
      <pointLight ref={emberRef} color={EMBER_COLOR} intensity={0} distance={EMBER_DISTANCE} decay={2} />
    </>
  );
}

function hexToRgb255(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
