"use client";

import { useEffect, useRef } from "react";
import { SEUIL_TETE, seuilTeteOpacity } from "@/lib/seuil-tete";
import { seuilTeteEcho } from "@/lib/partition-echo";
import { arcScrollHeight } from "@/lib/reveal-arc";
import { renderWithNahuatl } from "@/lib/nahuatl";
import { useSceneRefs } from "./stag-scene/scene-refs-context";

/**
 * La ligne de seuil des pages echo, en haut a gauche du calque fixe (13/09,
 * X2 de l'audit). Elle lit la progression de l'arc a chaque image, comme
 * FadingBlock, et s'efface apres le premier quart. En mode recit le CSS la
 * remet dans le flux, opaque. Elle reste dans le DOM en tete de <main> :
 * un lecteur d'ecran l'entend a sa place, avant le contenu.
 *
 * LA NUIT (10/12, L3) : quand la ligne a une version de nuit, les deux sont
 * rendues et le CSS ne garde que celle de la face (`data-theme` est pose
 * sur <html> avant le premier paint : ni eclair ni ecart d'hydratation). La
 * ligne cachee est en `display: none`, donc ni lue ni entendue.
 */
export default function SeuilTete({ texte, texteNuit }: { texte: string; texteNuit?: string }) {
  const refs = useSceneRefs();
  const ref = useRef<HTMLParagraphElement>(null);
  // Partie avant que le contenu monte jusqu'a elle (10/12, DA-5,
  // lib/partition-echo) : lue au montage et au redimensionnement.
  const specRef = useRef<{ holdUntil: number; goneAt: number }>(SEUIL_TETE);
  useEffect(() => {
    const mesurer = () => {
      const el = ref.current;
      const contenu = document.querySelector("main .contentPage");
      if (!el || !contenu) return;
      const vh = window.innerHeight;
      const contact = contenu.getBoundingClientRect().top + window.scrollY - el.getBoundingClientRect().bottom;
      specRef.current = seuilTeteEcho(contact, arcScrollHeight(vh, document.documentElement.scrollHeight - vh));
    };
    mesurer();
    const tard = window.setTimeout(mesurer, 1500);
    window.addEventListener("resize", mesurer);
    return () => {
      window.clearTimeout(tard);
      window.removeEventListener("resize", mesurer);
    };
  }, []);
  useEffect(() => {
    if (!refs) return;
    let raf = 0;
    let derniere = -1;
    const tick = () => {
      const el = ref.current;
      if (el) {
        const o = refs.reducedMotionRef.current ? 1 : seuilTeteOpacity(refs.progressRef.current, specRef.current);
        if (o !== derniere) {
          derniere = o;
          el.style.opacity = String(o);
          el.style.visibility = o > 0.01 ? "visible" : "hidden";
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [refs]);
  return (
    <p ref={ref} className="seuilTete" data-seuil-tete="fixe">
      {texteNuit ? (
        <>
          <span className="seuilFaceJour">{renderWithNahuatl(texte)}</span>
          <span className="seuilFaceNuit">{renderWithNahuatl(texteNuit)}</span>
        </>
      ) : (
        renderWithNahuatl(texte)
      )}
    </p>
  );
}
