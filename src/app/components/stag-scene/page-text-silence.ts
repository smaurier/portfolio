import { isTextSilent, shouldStrike } from "@/lib/strike-silence";

/**
 * Le cote page de lib/strike-silence (N10, 14/12) : la colonne de texte et
 * l'ecran utile sous le bandeau, mesures a l'instant. Lu seulement quand la
 * frappe est armee et le ciel au midi, donc quelques images par visite.
 */
export function isPageTextSilent(): boolean {
  // Scene seule : le texte est masque mais garde sa place (le scroll pilote l'arc).
  if (document.body.classList.contains("nahual-scene-only")) return true;
  const column = document.querySelector(".contentPage")?.getBoundingClientRect();
  const bannerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  return isTextSilent(column ? { top: column.top, bottom: column.bottom } : null, { top: bannerBottom, bottom: window.innerHeight });
}

/** La frappe part-elle a cette image ? Au midi, armee, hors mouvement reduit, et dans le silence du texte. */
export function shouldStrikeNow(armed: boolean, reducedMotion: boolean, ignite: number): boolean {
  return shouldStrike({ armed, reducedMotion, ignite, textSilent: isPageTextSilent });
}
