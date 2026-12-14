"use client";

import type { MouseEvent } from "react";
import { moteurDefilement } from "./smooth-scroll";

/**
 * LE SOMMAIRE DE PROJETS (14/12, N3). Au telephone, Projets fait 11 ecrans
 * et la quatrieme etude arrivait apres six : qui la cherchait ne savait pas
 * qu'elle existait. Sous l'introduction, et non dans le premier ecran, qui
 * reste a la scene et a la ligne de seuil.
 *
 * De vraies ancres : sans JavaScript et en mouvement reduit, la page saute
 * et le clavier repart de l'etude. Avec le moteur lisse, elle glisse comme
 * sous la jauge de l'accueil (1,6 s), et le focus va au titre de l'etude :
 * le lecteur d'ecran l'annonce, la tabulation suivante reste dedans.
 */
export default function ProjectsTableOfContents({
  label,
  studies,
}: {
  label: string;
  studies: { id: string; title: string }[];
}) {
  const glide = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const lenis = moteurDefilement.lenis;
    const study = document.getElementById(id);
    if (!lenis || !study) return;
    event.preventDefault();
    const banner = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    lenis.scrollTo(study.getBoundingClientRect().top + window.scrollY - banner - 16, { duration: 1.6 });
    study.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };
  return (
    <nav className="projetsSommaire" aria-label={label}>
      <ol>
        {studies.map((study) => (
          <li key={study.id}>
            <a href={`#${study.id}`} onClick={(event) => glide(event, study.id)}>
              {study.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
