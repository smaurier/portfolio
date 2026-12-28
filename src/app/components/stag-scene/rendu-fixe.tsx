"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import type { Object3D } from "three";
import { usePathname } from "next/navigation";
import { RENDU_FIXE, continuerLaComposition, doitComposer, partChangee, instantDePose } from "@/lib/rendu-fixe";
import { COLD_LAYER, SHADERS_WARM_EVENT, WARMUP_FALLBACK_MS } from "./shader-warmup";

/** L'image reduite a 24 x 24 luminances : de quoi dire si elle bouge encore. */
function luminancesDe(toile: HTMLCanvasElement): number[] {
  const petite = document.createElement("canvas");
  petite.width = 24;
  petite.height = 24;
  const g = petite.getContext("2d");
  if (!g) return [];
  g.drawImage(toile, 0, 0, 24, 24);
  const { data } = g.getImageData(0, 0, 24, 24);
  const lums: number[] = [];
  for (let i = 0; i < data.length; i += 4) lums.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  return lums;
}

/** Les objets dessinables qu'on verrait, encore sur la couche froide de la chauffe (N18). */
function retenusVisibles(scene: Object3D): number {
  let n = 0;
  scene.traverseVisible((o) => {
    if ("material" in o && o.layers.isEnabled(COLD_LAYER)) n += 1;
  });
  return n;
}

/**
 * Compose l'image fixe quand le canvas ne tourne pas de lui-meme (09/12, AU8,
 * lib/rendu-fixe) : a l'arrivee (le foyer pose) et a chaque changement de
 * face, de page ou de taille, une seance continue, toile masquee, temps fige,
 * jusqu'a ce que la scene soit posee ; puis la toile se montre. Rien ne
 * s'anime sous les yeux. Une pause en cours de visite ne declenche rien : la
 * derniere image est deja la bonne. `data-rendu-fixe="pose"` sur <html> dit
 * qu'une seance a fini (pour les tests).
 *
 * N18 (28/12) : la seance attend que plus rien de visible ne soit retenu sur
 * la couche froide (lib/rendu-fixe, `retenus`), et l'horloge reste figee a
 * l'instant pose. r3f remet son horloge a zero a chaque `setFrameloop`, et
 * « a la demande » chaque image prend le temps reel : les images d'apres la
 * pose se rendaient a 0,1-0,6 s, l'instant que DA-2 avait ecarte, et ce
 * n'etait plus l'image posee.
 */
export function RenduFixe({ frameloop }: { frameloop: "always" | "demand" }) {
  const advance = useThree((s) => s.advance);
  const lireEtat = useThree((s) => s.get);
  const pathname = usePathname();
  const boucle = useRef(frameloop);
  useEffect(() => {
    boucle.current = frameloop;
    if (frameloop === "always") lireEtat().clock.autoStart = true;
  }, [frameloop, lireEtat]);
  const instant = useRef<number | null>(null);
  const chaud = useRef(false);
  const composerRef = useRef<() => void>(() => {});

  useEffect(() => {
    let raf = 0;
    let seance = 0;
    const html = document.documentElement;
    const composer = () => {
      if (!doitComposer({ frameloop: boucle.current, documentCache: document.hidden })) return;
      if (html.getAttribute("data-foyer") !== "done") return;
      const etat = lireEtat();
      const toile = etat.gl.domElement;
      const ici = ++seance;
      cancelAnimationFrame(raf);
      // Le temps fige : en boucle `never`, advance(t) au meme t ne fait rien bouger.
      etat.setFrameloop("never");
      if (instant.current === null) instant.current = instantDePose(etat.clock.elapsedTime);
      const t = instant.current;
      toile.style.visibility = "hidden";
      html.setAttribute("data-rendu-fixe", "compose");
      const debut = performance.now();
      let images = 0;
      let calmes = 0;
      let derniere: number[] | null = null;
      let retenus = retenusVisibles(etat.scene);
      const pas = () => {
        if (ici !== seance) return;
        advance(t);
        images += 1;
        if (images % RENDU_FIXE.controleToutesLes === 0) {
          const actuelle = luminancesDe(toile);
          calmes = partChangee(derniere, actuelle) < RENDU_FIXE.seuilCalme ? calmes + 1 : 0;
          derniere = actuelle;
          retenus = retenusVisibles(lireEtat().scene);
        }
        const encore = continuerLaComposition({
          ecouleMs: performance.now() - debut,
          chaud: chaud.current,
          repliMs: WARMUP_FALLBACK_MS + 300,
          calmesDeSuite: calmes,
          retenus,
        });
        if (encore) {
          raf = requestAnimationFrame(pas);
          return;
        }
        const apres = lireEtat();
        apres.setFrameloop(boucle.current);
        if (boucle.current === "demand") {
          // L'instant reste celui de l'image : getDelta rend 0, le temps ne repart pas.
          apres.clock.stop();
          apres.clock.autoStart = false;
          apres.clock.elapsedTime = t;
        }
        toile.style.visibility = "";
        html.setAttribute("data-rendu-fixe", "pose");
      };
      raf = requestAnimationFrame(pas);
    };
    composerRef.current = composer;
    const auChaud = () => {
      chaud.current = true;
    };
    window.addEventListener(SHADERS_WARM_EVENT, auChaud);
    // L'arrivee et la face se lisent sur <html> ; la taille, a la fenetre.
    const observateur = new MutationObserver(composer);
    observateur.observe(html, { attributes: true, attributeFilter: ["data-foyer", "data-theme"] });
    window.addEventListener("resize", composer);
    return () => {
      seance += 1;
      cancelAnimationFrame(raf);
      observateur.disconnect();
      window.removeEventListener("resize", composer);
      window.removeEventListener(SHADERS_WARM_EVENT, auChaud);
      lireEtat().gl.domElement.style.visibility = "";
      lireEtat().clock.autoStart = true;
      if (lireEtat().frameloop === "never") lireEtat().setFrameloop(boucle.current);
    };
  }, [advance, lireEtat]);

  // Une page nouvelle : une scene nouvelle, a rechauffer et a composer (et au
  // premier montage, si le foyer est deja pose).
  useEffect(() => {
    chaud.current = false;
    composerRef.current();
  }, [pathname]);

  return null;
}
