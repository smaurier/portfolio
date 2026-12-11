"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { usePathname } from "next/navigation";
import { RENDU_FIXE, continuerLaComposition, doitComposer, partChangee, instantDePose } from "@/lib/rendu-fixe";
import { SHADERS_WARM_EVENT, WARMUP_FALLBACK_MS } from "./shader-warmup";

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

/**
 * Compose l'image fixe quand le canvas ne tourne pas de lui-meme (09/12, AU8,
 * lib/rendu-fixe) : a l'arrivee (le foyer pose) et a chaque changement de
 * face, de page ou de taille, une seance continue, toile masquee, temps fige,
 * jusqu'a ce que la scene soit posee ; puis la toile se montre. Rien ne
 * s'anime sous les yeux. Une pause en cours de visite ne declenche rien : la
 * derniere image est deja la bonne. `data-rendu-fixe="pose"` sur <html> dit
 * qu'une seance a fini (pour les tests).
 */
export function RenduFixe({ frameloop }: { frameloop: "always" | "demand" }) {
  const advance = useThree((s) => s.advance);
  const lireEtat = useThree((s) => s.get);
  const pathname = usePathname();
  const boucle = useRef(frameloop);
  useEffect(() => {
    boucle.current = frameloop;
  }, [frameloop]);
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
      const pas = () => {
        if (ici !== seance) return;
        advance(t);
        images += 1;
        if (images % RENDU_FIXE.controleToutesLes === 0) {
          const actuelle = luminancesDe(toile);
          calmes = partChangee(derniere, actuelle) < RENDU_FIXE.seuilCalme ? calmes + 1 : 0;
          derniere = actuelle;
        }
        const encore = continuerLaComposition({
          ecouleMs: performance.now() - debut,
          chaud: chaud.current,
          repliMs: WARMUP_FALLBACK_MS + 300,
          calmesDeSuite: calmes,
        });
        if (encore) {
          raf = requestAnimationFrame(pas);
          return;
        }
        lireEtat().setFrameloop(boucle.current);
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
