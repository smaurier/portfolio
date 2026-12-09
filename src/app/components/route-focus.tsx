"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * LE FOCUS SUR LE TITRE AU CHANGEMENT DE PAGE (SPA, RGAA 12.8).
 *
 * Au changement de pathname, attend 250 ms que le nouveau <main> soit
 * peint, puis DEPLACE le focus vers son premier <h1> (repli : <main>).
 * Retour RGAA du 30/08 : « SPA React : oublier de repositionner le focus
 * au changement de page = non conforme recurrent ». Recommandation
 * Access42 : « conteneur avec tabindex='-1' qui reprend le titre de la
 * page ». Le lecteur d'ecran lit le titre focalise, et l'utilisateur
 * clavier repart du haut de la nouvelle page au lieu de l'element de
 * navigation qu'il vient d'activer.
 *
 * C'EST LE FOCUS SEUL QUI DIT LE TITRE (09/12, E13). Ce composant poussait
 * aussi le titre dans une region aria-live, et Next.js annonce de son cote
 * le titre du document (globals.css, `next-route-announcer`) : mesure en
 * ligne, de l'accueil vers Services, le lecteur d'ecran entendait
 * « Services » trois fois, l'alerte assertive de Next coupant la ligne de
 * seuil. annonce-de-page.spec le garde.
 *
 * Saute le premier montage : au chargement, le lecteur d'ecran lit deja la
 * page depuis le haut.
 */
export default function RouteFocus() {
  const pathname = usePathname();
  const skipFirstRef = useRef(true);

  useEffect(() => {
    if (skipFirstRef.current) {
      skipFirstRef.current = false;
      return;
    }
    // 250 ms : compromis entre la fin du commit React et le montage du
    // nouveau <main>. Trop court, le h1 n'est pas encore la.
    const timer = window.setTimeout(() => {
      const main = document.getElementById("main");
      const focusTarget = main?.querySelector<HTMLElement>("h1") ?? main;
      if (!focusTarget) return;
      // tabindex pose ici : focalisable par programme, hors de l'ordre de Tab.
      focusTarget.setAttribute("tabindex", "-1");
      // SANS DEFILER (17/09). `preventScroll: false` laissait le
      // navigateur amener le titre a l'ecran de lui-meme, et sur les
      // pages de scene le h1 vit dans un conteneur haut : mesure, passage
      // Projets vers Contact, trois passes identiques -- 250 ms apres le
      // commit, le defilement sautait de 0 a 506 px et la camera de dix-
      // huit unites, avant que le filet de `garantirLeHaut` ne le ramene
      // une seconde plus tard. Le visiteur arrivait en haut de l'arc, se
      // faisait jeter a 14 % de l'arc, puis rappeler.
      //
      // Ca ne retire rien a RGAA 12.8 : le focus va toujours au titre de
      // la nouvelle page, et c'est cela que la regle demande. Le titre est
      // deja a l'ecran quand on arrive, puisque le calque de scene est
      // pose par-dessus la fenetre ; le defilement du navigateur ne le
      // rendait pas visible, il deplaçait le monde.
      focusTarget.focus({ preventScroll: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
