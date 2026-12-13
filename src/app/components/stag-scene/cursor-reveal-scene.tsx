"use client";

import { useEffect, useRef, type MutableRefObject, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MATERIAL_SWEEP_EVERY } from "./shader-patch";
import { Vector3, type Group } from "three";
import { getRevealFloor } from "@/lib/reveal-arc";
import { remapNorthArc } from "@/lib/direction-arc";
import { lireArcP } from "./arc-store";
import { useCurrentDirection } from "./use-current-direction";
import { applyCursorReveal, createCursorRevealUniforms, setCursorRevealFloor, REVEAL_RADIUS_CSS } from "./cursor-reveal";
import { SONDE } from "@/lib/sonde";
import { refletStore } from "./reflet-store";
import { codexStore } from "./codex-store";
import { alphaTraversee } from "./bascule-store";

/**
 * Enveloppe toute la scène 3D dans la révélation par curseur (cf
 * cursor-reveal.ts) : portée confirmée par Sylvain le 18/08 ("tous les
 * éléments de la scène 3D"), donc englobe aussi le cerf/le maïs/les lianes,
 * pas seulement l'environnement (contrairement à EnvironmentDepthFade qui,
 * lui, exclut délibérément le sujet).
 *
 * `noticedRef` : le premier mouvement de souris compte comme "remarquer le
 * visiteur", au même titre que le scroll (StagModel pose aussi ce
 * déclencheur) : retour de Sylvain : "d'autres événements sur la scène
 * liés à ce point [...] feront aussi que le cerf lève la tête rapidement."
 * Jamais remis à false.
 *
 * Patché dans useFrame plutôt qu'un useEffect au montage : certains
 * enfants (flore CC0 sous Suspense) montent après le premier rendu : même
 * raison déjà documentée pour environment-depth-fade.tsx. applyCursorReveal
 * est idempotent (WeakSet dans cursor-reveal.ts), le coût par frame quand
 * tout est déjà patché est négligeable.
 *
 * `progressRef` (20/08) : le plancher de révélation (opacité/saturation
 * minimales, cf cursor-reveal.ts) suit maintenant le scroll plutôt que de
 * rester figé : retour de Sylvain : "on est encore majoritairement en noir
 * et blanc et transparence à la fin", la scène restait grise/translucide
 * hors du rayon du curseur même à "chemins révélés".
 */
export default function CursorRevealScene({
  children,
  noticedRef,
  progressRef,
}: {
  children: ReactNode;
  noticedRef: MutableRefObject<boolean>;
  progressRef: MutableRefObject<number>;
}) {
  const groupRef = useRef<Group>(null);
  const sweepRef = useRef(0);
  const { gl, camera } = useThree();
  const direction = useCurrentDirection();
  // Second halo (02/09, element D) : blend crossfade vers 1 au Nord, et
  // le point du cerf projete en espace ecran (centre de symetrie).
  const mirrorBlendRef = useRef(direction === "obsidienne" ? 1 : 0);
  const centerRef = useRef(new Vector3());
  const uniformsRef = useRef(createCursorRevealUniforms());
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;

    function handlePointerMove(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      noticedRef.current = true;
    }

    // pointermove (pas mousemove) : couvre aussi le glisser tactile, seul
    // signal de mouvement disponible sur un écran sans souris. `window`
    // plutôt que le seul canvas : la révélation doit pouvoir commencer dès
    // qu'on approche, pas seulement une fois pile au-dessus du canvas.
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [gl, noticedRef]);

  useFrame(() => {
    const canvas = gl.domElement;
    const dpr = gl.getPixelRatio();
    const uniforms = uniformsRef.current;
    uniforms.uResolution.value.set(canvas.width, canvas.height);
    // Le halo garde sa taille a l'oeil quelle que soit la densite d'ecran
    // (13/09) : le rayon vit en points CSS et se convertit ici, comme la
    // position de la souris juste en dessous.
    uniforms.uRevealRadius.value = REVEAL_RADIUS_CSS * dpr;

    if (pointerRef.current) {
      // gl_FragCoord a son origine en bas à gauche (convention WebGL),
      // clientY en haut à gauche (convention DOM) : inversion nécessaire.
      // *dpr : clientX/Y sont en pixels CSS, gl_FragCoord en pixels du
      // framebuffer (canvas.width/height, déjà mis à l'échelle par R3F).
      uniforms.uMouse.value.set(
        pointerRef.current.x * dpr,
        canvas.height - pointerRef.current.y * dpr,
      );
    }

    // Reflet menteur du tonalli : la souris miroitee par rapport au cerf
    // (cible camera, y=1) projete a l'ecran. Meme convention que uMouse
    // (origine en bas a gauche, pixels du framebuffer).
    const mirrorTarget = direction === "obsidienne" ? 1 : 0;
    mirrorBlendRef.current += (mirrorTarget - mirrorBlendRef.current) * alphaTraversee();
    uniforms.uMirror.value = mirrorBlendRef.current;
    if (mirrorBlendRef.current > 0.001 && pointerRef.current) {
      const c = centerRef.current.set(0, 1, 0).project(camera);
      const cx = (c.x * 0.5 + 0.5) * canvas.width;
      const cy = (c.y * 0.5 + 0.5) * canvas.height;
      uniforms.uMouse2.value.set(2 * cx - uniforms.uMouse.value.x, 2 * cy - uniforms.uMouse.value.y);
    }

    // Balayage cadence, pas a chaque image (voir MATERIAL_SWEEP_EVERY).
    if (groupRef.current && sweepRef.current++ % MATERIAL_SWEEP_EVERY === 0) applyCursorReveal(groupRef.current, uniforms);
    // Au Nord, le plancher de revelation suit l'arc INVERSE (02/09, retour
    // Sylvain "plus de lumiere au depart") : sans ca, le haut de page
    // restait noir hors du halo du curseur, quelle que soit la lumiere.
    const rawP = progressRef.current;
    // L'arc vient du depot (16/09, arc-store) : il traverse pendant un
    // passage cardinal au lieu de basculer avec la route. Le relire ici
    // pour son compte faisait sauter le plancher de toute la scene.
    const p = lireArcP(direction, rawP);
    setCursorRevealFloor(uniforms, getRevealFloor(p));
    // SONDE DE L'ENCRE (15/09, retour de Sylvain : « la lumiere est revenue
    // au dilue »). « Dilue » a un sens exact dans ce shader : hors du halo,
    // la scene est melangee vers son propre gris par `uMinSaturation`. Sans
    // ces valeurs sous les yeux, on ne peut qu'avoir un avis ; avec elles on
    // a un nombre. Meme motif que __nahualCodexU.
    if (SONDE) {
      (window as unknown as { __nahualEncre?: unknown }).__nahualEncre = {
        arc: rawP,
        arcLumiere: p,
        plancher: getRevealFloor(p),
        saturationMini: uniforms.uMinSaturation.value,
        opaciteMini: uniforms.uMinOpacity.value,
        encre: uniforms.uRevealInk.value,
        obsidienne: uniforms.uRevealObsidienne.value,
        rayon: uniforms.uRevealRadius.value,
      };
    }
    // Le trait d'encre qui borde la couleur n'existe que sur le papier
    // (13/09) : il suit la part de reflet, donc il arrive avec la face
    // claire et s'en va avec elle, sans branche a maintenir.
    uniforms.uRevealInk.value = refletStore.k;
    // L'obsidienne est l'autre face du meme geste : elle monte quand le
    // papier tombe.
    uniforms.uRevealObsidienne.value = 1 - refletStore.k;
    // Le trace du codex (13/09) : meme conversion que la souris, origine
    // en bas a gauche et pixels du framebuffer.
    uniforms.uCodex.value = codexStore.amount;
    if (codexStore.amount > 0.001) {
      uniforms.uCodexFront.value = codexStore.front;
      uniforms.uCodexSign.value = codexStore.sign;
      uniforms.uCodexMatiere.value = codexStore.matiere;
      // Sonde de dev (13/09) : l'etat du trace, indebogable depuis l'image
      // seule (c'est elle qui a montre que la normalisation de la distance
      // etait fausse). Meme motif que __nahualXolotl.
      if (SONDE) {
        (window as unknown as { __nahualCodexU?: unknown }).__nahualCodexU = {
          matiere: uniforms.uCodexMatiere.value,
          codex: uniforms.uCodex.value,
          front: uniforms.uCodexFront.value,
        };
      }
      uniforms.uCodexOrigin.value.set(codexStore.x * dpr, canvas.height - codexStore.y * dpr);
    }
  });

  return <group ref={groupRef}>{children}</group>;
}
