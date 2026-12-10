"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languesAMontrer } from "@/lib/langue-introuvable";

export type LigneIntrouvable = { lang: "fr" | "en" | "es"; titre: string; texte: string; ancien: string; retour: string; href: string };

/**
 * La page introuvable dans la langue de l'adresse (09/12, V2,
 * lib/langue-introuvable). `not-found` ne recoit pas la langue de la route,
 * mais l'adresse la porte : un vieux lien `/fr/…` lit une page, pas trois.
 */
export function IntrouvableLangues({ lignes }: { lignes: readonly LigneIntrouvable[] }) {
  const montrees = languesAMontrer(usePathname(), lignes.map((l) => l.lang));
  return lignes
    .filter((l) => montrees.includes(l.lang))
    .map((l) => (
      <section key={l.lang} lang={l.lang} className="notFoundLang">
        <h1>{l.titre}</h1>
        <p>{l.texte}</p>
        <p>{l.ancien}</p>
        <p>
          <Link href={l.href} className="notFoundLink">
            {l.retour}
          </Link>
        </p>
      </section>
    ));
}
