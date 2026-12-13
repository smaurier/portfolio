import { arcScrollHeight } from "@/lib/reveal-arc";
import { moteurDefilement } from "../smooth-scroll";

/**
 * Descendre ou remonter a un point du recit : le meme geste pour les
 * chiffres de la jauge (10/12, E5) et le focus clavier sur la rose (13/12,
 * N4). Le moteur lisse quand il est monte ; sinon, en mouvement reduit, la
 * page y va d'un coup.
 */
export function allerAuProgres(progres: number): void {
  const vh = window.innerHeight;
  const haut = progres * arcScrollHeight(vh, document.documentElement.scrollHeight - vh);
  if (moteurDefilement.lenis) moteurDefilement.lenis.scrollTo(haut, { duration: 1.6 });
  else window.scrollTo({ top: haut, behavior: "auto" });
}
