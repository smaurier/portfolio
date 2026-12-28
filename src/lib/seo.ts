import type { Metadata } from "next";
/**
 * Constantes SEO globales (28/08). Une seule source de vérité pour
 * l'URL prod, le nom du studio, l'email, etc. Utilisée par metadata,
 * sitemap, robots, JSON-LD, OG image.
 */

export const SITE_URL = "https://nahual.fr";
export const SITE_NAME = "Nahual";
export const STUDIO_NAME = "Nahual · studio de création";
export const AUTHOR_NAME = "Sylvain Maurier";
export const AUTHOR_EMAIL = "bonjour@nahual.fr";
// La bonne adresse : corrigée dans l'en-tête le 22/07 (« URL LinkedIn a jour »).
// L'autre, posée le 28/08 sans source, pointait le JSON-LD ailleurs (#288).
export const AUTHOR_LINKEDIN = "https://www.linkedin.com/in/smaurier/";
export const AUTHOR_GITHUB = "https://github.com/smaurier";
// sylvainmaurier.com (achete 29/08) redirige 301 → nahual.fr via
// Netlify domain settings. Reference dans JSON-LD Person.sameAs pour
// signaler l'equivalence a Google.
export const AUTHOR_SITE = "https://sylvainmaurier.com";

export const FAVICON_PATH = "/img/mini-logo.svg";

/**
 * La description d'une page (23/12, issue #287) : son chapeau, coupe au mot
 * pres sous `max` signes. Avant, toutes les pages secondaires portaient la
 * description de l'accueil ; ce sont les mots de la page, rien d'ecrit pour
 * l'occasion.
 */
export function descriptionDePage(chapeau: string, max = 160): string {
  const texte = chapeau.replace(/\s+/g, " ").trim();
  if (texte.length <= max) return texte;
  const coupe = texte.slice(0, max - 1);
  const dernierBlanc = coupe.lastIndexOf(" ");
  const net = (dernierBlanc > max / 2 ? coupe.slice(0, dernierBlanc) : coupe).replace(/[\s,;:·.]+$/, "");
  return `${net}…`;
}

/**
 * Les metadonnees d'une page secondaire (23/12, issue #287) : son titre,
 * sa description (son chapeau), sa canonique et ses equivalents dans les
 * autres langues, son image de partage (generee par `opengraph-image.tsx`
 * de son segment, dans sa direction ; 13/09).
 */
export function metaDePage(p: { titre: string; chapeau: string; chemin: string; chemins: Record<string, string>; image: string }): Metadata {
  const titre = `${p.titre} · ${SITE_NAME}`;
  const description = descriptionDePage(p.chapeau);
  const url = `${SITE_URL}${p.chemin}`;
  return {
    title: titre,
    description,
    alternates: { canonical: url, languages: p.chemins },
    openGraph: { title: titre, description, url, images: [{ url: p.image, width: 1200, height: 630, alt: titre }] },
    twitter: { images: [p.image] },
  };
}
