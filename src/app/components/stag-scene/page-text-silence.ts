import { hasReaderPassedText, shouldStrike, type Band } from "@/lib/strike-silence";

/** Le texte que la frappe ne doit pas couper : la colonne de contenu et le chant des pages echo. */
const TEXT_BLOCKS = ".contentPage, .chantEcho";

/**
 * Le cote page de lib/strike-silence (N10, 14/12) : les blocs de texte et
 * l'ecran utile sous le bandeau, mesures a l'instant. Lu seulement quand la
 * frappe est armee et le ciel au midi.
 */
export function hasReaderPassedPageText(): boolean {
  // Scene seule : le texte est masque mais garde sa place (le scroll pilote l'arc).
  if (document.body.classList.contains("nahual-scene-only")) return true;
  const texts: Band[] = [...document.querySelectorAll(TEXT_BLOCKS)].map((block) => {
    const rect = block.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  });
  const bannerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  return hasReaderPassedText(texts, { top: bannerBottom, bottom: window.innerHeight });
}

/** La frappe part-elle a cette image ? Au midi, armee, hors mouvement reduit, le texte passe. */
export function shouldStrikeNow(armed: boolean, reducedMotion: boolean, ignite: number): boolean {
  return shouldStrike({ armed, reducedMotion, ignite, textPassed: hasReaderPassedPageText });
}
