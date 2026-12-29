"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import { Vector3, type Group, type Material, type Mesh } from "three";
import {
  getDirectionalIntensity,
  getHeadTurnAmount,
  getIdleClipName,
  getRevealPhase,
  getRimColorBlend,
} from "@/lib/reveal-arc";
import { centerAndScale } from "./center-model";
import { applyHeadLook } from "./head-look";
import { applyRimLight, setBodyTintAmount, setEdgeIntensity, setEdgePulse, setNorthDark, setRimLightColor, setRimLightIntensity, type RimLightUniforms } from "./rim-light";
import { alphaTraversee, useCurrentDirection } from "./use-current-direction";
import { frostStore } from "./frost-store";
import { distributePitch, STAG_NECK_LIMITS } from "@/lib/neck-look";
import { Quaternion as SunQuaternion, Vector3 as SunVector3, type Object3D as SunObject3D } from "three";
import { pickNorthClip } from "@/lib/north-clips";
import StagAura from "./stag-aura";
import SpiritParticles from "./spirit-particles";
import { CARDINAL_VECTORS, useCardinalTransition } from "./cardinal-transition-context";
import { useSceneRefs } from "./scene-refs-context";
import { marquerPointFocal } from "./cursor-reveal";
import { tezcatlStore } from "./tezcatl-store";
import { poserPelage } from "@/lib/cerf-pelage";

// Nom de l'os tête dans le rig Quaternius (GLB inspecté le 21/08, cf memory
// project-nahual-da : chaîne Neck1→Neck2→Neck3→Head→Stag_Horns/Head_end).
const HEAD_BONE_NAME = "Head";

// Plafond du regard caméra (21/08) : un seul os (Head) porte déjà une
// courbure de repos importante dans le rig (le cou "grazing" du bind pose,
// ~85° entre Neck3 et Head) : un blend complet (1) remplace cette courbure
// par une orientation absolue vers la cible, ce qui pousse le cou en
// extension complète et se lit comme cassé plutôt que comme un regard
// attentif (vérifié visuellement le 21/08 : tête tendue vers le ciel à
// blend=1). Plafonner à une fraction garde une partie de la pose naturelle
// mélangée au regard : un vrai tour de tête, pas un remplacement total.
// 0.4 → 0.2 (30/08 retour Sylvain "on dirait l'exorciste") : meme a 40 %
// de blend, la superposition rotation-tete + suivi-souris + rotation-
// camera donnait un effet mecanique/possede desagreable. 20 % garde
// l'idee "le cerf remarque le visiteur" sans caricature.
const MAX_HEAD_TURN_BLEND = 0.2;
/** Le cabre (06/09, sens corrige 07/09) : tangage par os autour de l'axe
 * lateral du cerf, en radians au sommet. Sonde sur le squelette
 * (.scratch/rear-probe.mjs) : avec REAR_SIGN = -1 la tete monte de 3,79 a
 * 5,20 et les genoux avant passent au-dessus des hanches, l'arriere-train
 * ne bouge pas ; avec +1 il s'inclinait (retour Sylvain). */
const REAR_SIGN = -1;
const REAR_POSE: { name: string; pitch: number }[] = [
  { name: "Torso", pitch: 0.55 },
  { name: "Torso2", pitch: 0.18 },
  { name: "Neck1", pitch: -0.25 },
  { name: "FrontUpperLegL", pitch: 0.75 },
  { name: "FrontUpperLegR", pitch: 0.75 },
  { name: "FrontLowerLegL", pitch: -1.1 },
  { name: "FrontLowerLegR", pitch: -1.1 },
];
/** Regard vers le soleil (05/09) : part du total des butees utilisee, et
 * sens de rotation autour de l'axe X local des os du cou (a verifier a
 * l'oeil : si le museau descend au lieu de monter, inverser). */
const SUN_LOOK_SHARE = 0.75;
const SUN_LOOK_SIGN = 1;

const MODEL_PATH = "/models/stag.glb";
// Hauteur voulue en unités de scène, pas l'échelle native du GLB (les packs
// Quaternius exportent parfois dans une autre unité : mesurée, pas devinée :
// sans normalisation le modèle remplissait l'écran dès la hanche).
// Essai à 2.6 le 17/08 ("le cerf pourrait être plus grand") : remis à 2,
// l'idée reste ouverte mais mitigée (cf project-nahual-da) : mélangée à un
// changement de rayon caméra en même temps, on ne pouvait plus dire lequel
// des deux produisait quoi. À retester isolément si l'hypothèse revient.
const TARGET_HEIGHT = 2;

/**
 * Le cerf (Quaternius, CC0, pack "Animated Animal Pack" : cf memory
 * project-nahual-da). Séquence d'entrée (retour de Sylvain le 18/08, cf
 * src/lib/reveal-arc.ts) : Eating (se pose, broute) → Idle_2 (passage
 * bref) → Idle (tête relevée, état final dès qu'il "remarque" le
 * visiteur). Un temps "Walk" (avance scroll-scrubée) a existé entre le
 * 18/08 et le 20/08 : retiré (cf reveal-arc.ts pour le pourquoi), le cerf
 * apparaît directement à sa position de repos.
 *
 * `noticedRef` : partagé avec le parent (StagScene) plutôt que dérivé
 * seulement du scroll ici : retour de Sylvain le 18/08 : "on pourrait avoir
 * d'autres événements sur la scène liés à ce point qui feront aussi que le
 * cerf lève la tête rapidement" (ex. le mouvement de souris de l'effet de
 * révélation). Ce composant pose lui-même le déclencheur scroll (dès la
 * prise de conscience) mais n'est pas le seul à pouvoir mettre `noticedRef`
 * à true : jamais remis à false une fois vrai, quelle qu'en soit la cause.
 *
 * Regard caméra (21/08) : l'os Head pivote vers la caméra pendant le
 * face-à-face (getHeadTurnAmount), en layering par-dessus la pose du mixer
 * (applyHeadLook, cf head-look.ts : jamais un remplacement total). Pas de
 * vérification explicite de prefers-reduced-motion ici : `progressRef` ne
 * dépasse jamais 0 dans ce cas (le scroll est ignoré en amont, cf
 * stag-scene.tsx), donc getHeadTurnAmount(0) = 0 sans code dédié : même
 * raisonnement déjà appliqué à OrbitCamera/RevealLighting.
 */
export default function StagModel({
  progressRef,
  noticedRef,
  climaxRimColor,
  climaxAccentColor,
}: {
  progressRef: MutableRefObject<number>;
  noticedRef: MutableRefObject<boolean>;
  climaxRimColor?: string;
  climaxAccentColor?: string;
}) {
  const group = useRef<Group>(null);
  // Wrapper dedie au breath cycle (28/08 fix majeur) : separe de
  // group=<primitive> qui refere le scene interne deja scale par
  // centerAndScale. Baseline 1, multiplie par breath (0.997..1.003)
  // uniforme sans casser scene interne.
  const breathGroupRef = useRef<Group>(null);
  const sceneRefs = useSceneRefs();
  const { scene, animations } = useGLTF(MODEL_PATH);
  const { actions, mixer } = useAnimations(animations, group);
  const mixerRef = useRef(mixer);
  useEffect(() => {
    mixerRef.current = mixer;
  }, [mixer]);
  const currentClipRef = useRef<string | null>(null);
  const { camera } = useThree();
  // Scratch réutilisé d'une frame à l'autre, sans allocation dans la boucle (comme head-look.ts).
  const cameraWorldPos = useMemo(() => new Vector3(), []);
  // useMemo plutôt qu'un ref réassigné dans un effet : eslint-plugin-react-hooks
  // (compilateur React 19) refuse de muter une valeur affectée dans/à partir d'un
  // effet : useMemo garde le tableau d'uniforms stable par référence (recalculé
  // seulement si `scene` change), et useFrame ci-dessous mute juste leurs `.value`,
  // le seul moyen d'animer un uniform Three.js par frame.
  const rimUniforms: RimLightUniforms[] = useMemo(() => {
    // Les bois (Stag_Horns, statiques) partagent Material.001 avec une maille skinnee :
    // three alterne alors le programme (skinning on/off) a chaque image (profil 06/09 :
    // getParameters 9 %). Un clone pour les bois, AVANT le patch du lisere.
    const skinnedMaterials = new Set<Material>();
    scene.traverse((o) => {
      const m = o as Mesh;
      if ((m as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh && m.material && !Array.isArray(m.material)) skinnedMaterials.add(m.material);
    });
    poserPelage(skinnedMaterials); // un pelage, pas du metal (L2) ; AVANT le clone des bois, sinon ils restaient a 0,4 (11/12)
    scene.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh && !(m as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh && m.material && !Array.isArray(m.material) && skinnedMaterials.has(m.material)) m.material = m.material.clone();
    });
    return applyRimLight(marquerPointFocal(scene)); // le point focal (#278) : jamais translucide ni gris
  }, [scene]);
  // Nord (02/09) : cerf noir (crossfade) + gestes varies (clips alternes
  // par segments deterministes, cf lib/north-clips.ts).
  const direction = useCurrentDirection();
  const northDarkRef = useRef(direction === "obsidienne" ? 1 : 0);

  // Reset explicite des uniforms au mount (ou quand la couleur de la
  // direction change). Sans ce reset, les valeurs sont celles laissées
  // par la dernière frame de la page précédente (useGLTF cache les
  // materials → uniforms partagés entre navigations SPA) : visible
  // pendant les ~16 ms qui séparent le mount du premier tick useFrame
  // (retour Sylvain 25/08 : "le cerf garde la même teinte entre deux
  // scènes... toutes les valeurs doivent être réinitialisées"). Le
  // premier useFrame écrira les valeurs pour progress courant (0
  // grâce au reset scroll de SceneStage), ce reset garantit juste que
  // rien de visible dans l'intervalle ne trahisse la page précédente.
  useEffect(() => {
    setRimLightColor(rimUniforms, 0, climaxRimColor);
    setRimLightIntensity(rimUniforms, getDirectionalIntensity(0) * 0.4);
    setBodyTintAmount(rimUniforms, 0);
    setEdgeIntensity(rimUniforms, 0);
    setEdgePulse(rimUniforms, 0.65);
  }, [rimUniforms, climaxRimColor]);
  // Centrage + résolution de l'os tête faits synchronement pendant le
  // render (pas dans un useEffect) : sans ça, une fenêtre d'un frame
  // existe entre le premier montage du `<primitive>` (scene à échelle
  // native, énorme) et l'exécution de l'effet : le LoadingVeil fade déjà
  // pendant cette fenêtre (useProgress hit 100 dès que le glb est
  // chargé) et l'utilisateur voit brièvement le cerf à taille brute
  // (bug reload trouvé le 25/08, cf memory project-nahual-da).
  // centerAndScale est désormais idempotente (reset avant mesure), un
  // éventuel double-invoke de useMemo (strict mode React 19) ne cassera
  // pas la mise à l'échelle.
  const headBone = useMemo(() => {
    centerAndScale(scene, TARGET_HEIGHT);
    // Ombres (05/09) : le cerf projette son ombre (Sud seulement, cf
    // reveal-lighting).
    scene.traverse((o) => {
      if ((o as { isMesh?: boolean }).isMesh) o.castShadow = true;
    });
    return scene.getObjectByName(HEAD_BONE_NAME) ?? null;
  }, [scene]);
  // Regard vers le soleil (05/09, echo de scroll du Sud, go Sylvain avec
  // la contrainte « bloquer les articulations du cou ») : la chaine
  // Neck1 -> Neck2 -> Neck3 -> Head, chaque os avec sa butee
  // (lib/neck-look). Rien a voir avec l'ancien head-look (un seul os,
  // remplacement d'orientation, coupe le 30/08) : ici on AJOUTE un petit
  // tangage a chaque os par-dessus la pose du mixer, borne, reparti.
  const neckChain = useMemo(
    () => STAG_NECK_LIMITS.map((j) => scene.getObjectByName(j.name) ?? null) as (SunObject3D | null)[],
    [scene]
  );
  const sunLookRef = useRef(0);
  const rearChain = useMemo(() => REAR_POSE.map((j) => scene.getObjectByName(j.name) ?? null) as (SunObject3D | null)[], [scene]);
  const rearPoseRef = useRef({
    base: REAR_POSE.map(() => new SunQuaternion()),
    applied: REAR_POSE.map(() => new SunQuaternion()),
    primed: REAR_POSE.map(() => false),
  });
  const sunScratch = useMemo(
    () => ({
      q: new SunQuaternion(),
      axis: new SunVector3(1, 0, 0),
      right: new SunVector3(1, 0, 0),
      boneWorld: new SunQuaternion(),
      // Par os : la pose ecrite par le mixer (base) et ce qu'on a pose en
      // dernier (applied). Si l'os n'est pas anime par le clip courant, le
      // mixer ne le reecrit pas et notre rotation s'ACCUMULERAIT frame
      // apres frame (constate 05/09 : le cerf disparaissait, cou en
      // vrille). On repart donc de la base tant que le mixer n'a pas
      // touche a l'os.
    }),
    []
  );
  const sunPoseRef = useRef({
    base: STAG_NECK_LIMITS.map(() => new SunQuaternion()),
    applied: STAG_NECK_LIMITS.map(() => new SunQuaternion()),
    primed: STAG_NECK_LIMITS.map(() => false),
  });

  useEffect(() => {
    const clip = getIdleClipName(progressRef.current, noticedRef.current);
    const action = actions[clip];
    action?.reset().fadeIn(0.3).play();
    currentClipRef.current = clip;
    return () => {
      action?.fadeOut(0.3);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- progressRef/noticedRef lus une fois au montage, la suite est gérée par useFrame ci-dessous.
  }, [actions]);

  useFrame(() => {
    // Le gel de l'Est (06/09) : le cerf est fige dans la glace, le mixer
    // s'arrete ; il repart quand tout eclate (lib/frost, frost-store).
    mixerRef.current.timeScale = frostStore.active ? frostStore.state.timeScale : 1;
    // Déclencheur scroll du "remarqué" : dès la prise de conscience, pas de
    // retour en arrière. D'autres déclencheurs (ex. mouvement de souris)
    // peuvent aussi mettre noticedRef à true ailleurs dans l'arbre : cette
    // ligne ne fait qu'ajouter celui-ci, jamais ne l'annule.
    if (!noticedRef.current && getRevealPhase(progressRef.current) !== "penombre") {
      noticedRef.current = true;
    }

    const wantClip =
      direction === "obsidienne" && noticedRef.current
        ? pickNorthClip(performance.now() / 1000).clip
        : getIdleClipName(progressRef.current, noticedRef.current);
    if (wantClip === currentClipRef.current) return;

    actions[currentClipRef.current ?? ""]?.fadeOut(0.4);
    const nextAction = actions[wantClip];
    nextAction?.reset().fadeIn(0.4).play();
    currentClipRef.current = wantClip;
  });

  useFrame((state) => {
    // Le liseré capte la lumière qui monte avec l'arc de reveal, comme le
    // reste de la scène (RevealLighting) : jamais dominant (×0.4), un
    // simple accent qui suit le même rythme dramatique plutôt qu'une
    // intensité fixe déconnectée de la narration.
    // 26/08 : pulse cardiaque ~4s (retour Sylvain post-audit : mêmes
    // constantes que StagAura pour que rim et halo respirent en phase).
    const pulse = 0.65 + 0.35 * Math.pow(Math.sin(state.clock.elapsedTime * Math.PI * 0.25), 4);
    // 26/08 : multiplicateur rim boosté 0.4 → 0.75 : puisque le body
    // tint est ramené à 0.25 (retour "cerf uniforme"), le rim doit
    // porter davantage la teinte cardinale au bord pour rester
    // lisible comme signature de direction plutôt que juste un accent.
    const intensity = getDirectionalIntensity(progressRef.current) * 0.25 * pulse;
    setRimLightIntensity(rimUniforms, intensity);
    // Doré (repos) -> teinte de la direction courante (climax) sur la
    // fenêtre du rim (getRimColorBlend, 0.5→1.0, élargie le 25/08 par
    // retour Sylvain : "que ça monte progressivement lorsqu'on arrive à
    // la fin" : l'ancien getNavEmphasis, 0.75→1.0, se lisait comme un
    // saut de couleur au tout dernier moment). Couleur cible par
    // direction (Codex Nahual section 03, cf memory) : jade par défaut
    // (home / centre) via `climaxRimColor`.
    const rimBlend = getRimColorBlend(progressRef.current);
    setRimLightColor(rimUniforms, rimBlend, climaxRimColor);
    // Body tint diffus sur tout le corps (pas juste le liseré) : même
    // timing que le rim, retour Sylvain 25/08 : "la couleur progressive
    // doit aussi venir sur le cerf" (le liseré seul se lisait comme un
    // détail, pas une transformation).
    setBodyTintAmount(rimUniforms, rimBlend);
    // Lignes claires sur les angles low-poly (26/08). Boost 1.4→2.5
    // (retour Sylvain "edge light pourrait être encore plus prononcé").
    // Intensity porte le blend, uEdgePulse porte la modulation forme
    // + colori (le shader multiplie les deux ensuite pour l'intensité
    // finale). Ligne fine + cardinal en valley, ligne épaisse + flash
    // blanc en peak → la ligne respire au lieu de juste s'atténuer.
    // Entaille par une lame d'obsidienne (02/09, Nord, mythologie
    // Itzehecayan : le vent coupe les ames) : eclair FROID du liseret,
    // ligne epaisse + flash blanc pendant ~0.5 s, puis retour. Publie par
    // ObsidianBlades dans tezcatlStore.
    const hit = tezcatlStore.stagHit;
    const hitEnv = hit ? hit.strength * Math.exp(-(state.clock.elapsedTime - hit.at) * 6) : 0;
    setEdgeIntensity(rimUniforms, rimBlend * 0.6 + hitEnv * 1.5);
    setEdgePulse(rimUniforms, Math.max(pulse, hitEnv));
    // Cerf noir du Nord : crossfade ~800 ms, snap en reduced-motion.
    const darkTarget = direction === "obsidienne" ? 1 : 0;
    northDarkRef.current = sceneRefs?.reducedMotionRef.current
      ? darkTarget
      : northDarkRef.current + (darkTarget - northDarkRef.current) * alphaTraversee();
    setNorthDark(rimUniforms, northDarkRef.current);
  });

  const transition = useCardinalTransition();
  // Scratch pour cible cardinale pendant la transition "cerf mène"
  // (28/08). Évite un new Vector3 par frame.
  const cardinalTargetScratch = useMemo(() => new Vector3(), []);
  // Regard mouse actif (28/08 boite outil B) : position souris
  // normalisee -1..1 pour piloter tete + un scratch monde pour la
  // cible virtuelle "curseur projete devant la scene".
  const mouseWorldTargetScratch = useMemo(() => new Vector3(), []);
  const mouseNormalizedRef = useRef({ x: 0, y: 0 });
  const mouseSmoothRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    function onMove(e: PointerEvent) {
      mouseNormalizedRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNormalizedRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    // Cerf breath cycle (28/08 boite outil A, FIX MAJEUR 28/08 apres
    // retour Sylvain "cerf toujours super gros" + analyse code : mon
    // group.current.scale.setScalar(breath) ecrivait sur scene.scale
    // (car ref={group} etait sur <primitive> pas sur wrapper <group>)
    // qui a un scale centerAndScale ~0.4. setScalar(1.003) → cerf 2.5x
    // plus grand. Fix : breathGroupRef sur nouveau wrapper <group>
    // parent qui commence baseline 1, multiplie par breath sans casser
    // scene interne.
    if (breathGroupRef.current) {
      // Freeze breath cycle si prefers-reduced-motion (RGAA 13.6).
      const frozenNow = frostStore.active ? frostStore.state.frost : 0;
      const breath = sceneRefs?.reducedMotionRef.current
        ? 1
        : 1 + Math.sin(state.clock.elapsedTime * Math.PI * 0.5) * 0.003 * (1 - frozenNow);
      breathGroupRef.current.scale.setScalar(breath);
      // Recul a l'entaille (02/09) : le corps se derobe du cote oppose a
      // la lame, petit pivot + pas de cote, retour exponentiel. Pas de
      // head-look (cou casse, cf ci-dessous) : c'est tout le corps.
      const hit = tezcatlStore.stagHit;
      const env = hit && !sceneRefs?.reducedMotionRef.current
        ? hit.strength * Math.exp(-(state.clock.elapsedTime - hit.at) * 4)
        : 0;
      breathGroupRef.current.rotation.y = -(hit?.side ?? 0) * env * 0.1;
      breathGroupRef.current.position.z = -(hit?.side ?? 0) * env * 0.08;
    }
    // Head-look COUPE le 30/08 (retour Sylvain "on dirait qu'il a le
    // cou casse" apres tentative de reduction MAX_HEAD_TURN_BLEND
    // 0.4 → 0.2). Le bone Head porte deja ~85° de courbure de repos
    // dans le rig (bind pose grazing) et toute rotation supplementaire,
    // meme faible, casse la ligne du cou visuellement. Sujet ferme pour
    // ce rig ; le module head-look.ts + ses tests restent en place au
    // cas ou on l'utiliserait un jour sur un autre asset avec un
    // meilleur bind pose (Xolo Fab par exemple, non teste).

    // Regard vers le soleil (05/09, Sud) : au climax de midi, le cerf leve
    // la tete vers le zenith. Cabre total = 75 % du total des butees
    // (~48 deg), reparti sur les quatre os, chacun borne : jamais un os
    // tordu au-dela de ce qu'un cou fait. Lisse (0.05/frame), s'efface
    // hors du Sud ; reduced-motion : progress reste 0, donc rien.
    {
      const p = progressRef.current;
      const climax = Math.min(1, Math.max(0, (p - 0.55) / 0.35));
      const eased = climax * climax * (3 - 2 * climax);
      const target = direction === "turquoise" ? eased : 0;
      sunLookRef.current += (target - sunLookRef.current) * 0.05;
      const amount = sunLookRef.current;
      if (amount > 0.001) {
        const total = STAG_NECK_LIMITS.reduce((a, j) => a + j.maxPitch, 0);
        const pitches = distributePitch(amount * total * SUN_LOOK_SHARE, STAG_NECK_LIMITS);
        // Axe de tangage = l'axe LATERAL du cerf (son X monde), exprime dans
        // le repere local de chaque os : independant des conventions d'axes
        // du rig (constate 05/09 : l'axe X local tordait la tete de cote).
        scene.getWorldQuaternion(sunScratch.boneWorld);
        sunScratch.right.set(1, 0, 0).applyQuaternion(sunScratch.boneWorld);
        for (let i = 0; i < neckChain.length; i++) {
          const bone = neckChain[i];
          if (!bone) continue;
          const pose = sunPoseRef.current;
          const touchedByMixer = !pose.primed[i] || !bone.quaternion.equals(pose.applied[i]);
          if (touchedByMixer) pose.base[i].copy(bone.quaternion);
          else bone.quaternion.copy(pose.base[i]);
          bone.updateWorldMatrix(true, false);
          bone.getWorldQuaternion(sunScratch.boneWorld).invert();
          sunScratch.axis.copy(sunScratch.right).applyQuaternion(sunScratch.boneWorld).normalize();
          sunScratch.q.setFromAxisAngle(sunScratch.axis, pitches[i] * SUN_LOOK_SIGN);
          bone.quaternion.multiply(sunScratch.q);
          pose.applied[i].copy(bone.quaternion);
          pose.primed[i] = true;
        }
      } else {
        for (let i = 0; i < neckChain.length; i++) sunPoseRef.current.primed[i] = false;
      }
    }

    // Le CABRE (06/09, Est) : juste apres l'explosion du gel, le cerf se
    // dresse sur ses pattes arriere. Pas de clip dans le modele : pose
    // procedurale ajoutee par-dessus le mixer, meme mecanique base/applied
    // que le regard vers le soleil, meme axe lateral monde. Les pattes
    // arriere sont sous Back, les pattes avant sous Torso : tourner Torso
    // dresse le buste, la tete et les pattes avant, qui se replient.
    {
      const amount = frostStore.active ? frostStore.rear : 0;
      if (amount > 0.001) {
        scene.getWorldQuaternion(sunScratch.boneWorld);
        sunScratch.right.set(1, 0, 0).applyQuaternion(sunScratch.boneWorld);
        for (let i = 0; i < REAR_POSE.length; i++) {
          const bone = rearChain[i];
          if (!bone) continue;
          const pose = rearPoseRef.current;
          const touchedByMixer = !pose.primed[i] || !bone.quaternion.equals(pose.applied[i]);
          if (touchedByMixer) pose.base[i].copy(bone.quaternion);
          else bone.quaternion.copy(pose.base[i]);
          bone.updateWorldMatrix(true, false);
          bone.getWorldQuaternion(sunScratch.boneWorld).invert();
          sunScratch.axis.copy(sunScratch.right).applyQuaternion(sunScratch.boneWorld).normalize();
          sunScratch.q.setFromAxisAngle(sunScratch.axis, REAR_POSE[i].pitch * amount * REAR_SIGN);
          bone.quaternion.multiply(sunScratch.q);
          pose.applied[i].copy(bone.quaternion);
          pose.primed[i] = true;
        }
      } else {
        for (let i = 0; i < REAR_POSE.length; i++) rearPoseRef.current.primed[i] = false;
      }
    }
  });

  return (
    <group>
      {/* Wrapper breath cycle (fix 28/08) : reference l'os scale
          separement de scene interne. Group parent breathGroupRef
          scaled uniforme 0.997..1.003, primitive interne inchange. */}
      <group ref={breathGroupRef}>
        <primitive ref={group} object={scene} />
      </group>
      {/* Halo diffus (26/08) : parenthèse dans le même repère que la
        * scène (déjà normalisée par centerAndScale), donc positionné en
        * dur au niveau du volume du cerf. climaxRimColor fallback jade
        * comme le reste des systèmes cardinaux. */}
      <StagAura
        progressRef={progressRef}
        climaxRimColor={climaxRimColor ?? "#00a86b"}
      />
      {/* Motes d'esprit cardinales (26/08, Phase 3 mytho) : flottent
        * autour du cerf en dérive lente, pulsent en phase avec le rim
        * et l'aura. Signal "esprits qui accompagnent le nahual" plus
        * qu'un décor abstrait. */}
      <SpiritParticles
        progressRef={progressRef}
        climaxRimColor={climaxRimColor ?? "#00a86b"}
        climaxAccentColor={climaxAccentColor ?? "#f97316"}
      />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
