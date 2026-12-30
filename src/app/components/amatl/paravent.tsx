"use client";

import { useLayoutEffect, useRef } from "react";
import { ATTENTE_PLANCHE, DUREE_PARAVENT, PANNEAUX, angleDePli, panneau, type Sens } from "@/lib/paravent";
import styles from "./paravent.module.css";

/**
 * LE PARAVENT (30/12/2026), cote composant : quatre copies de la planche,
 * une par panneau, que lib/paravent plie. Vers le texte, la copie est prise
 * au moment du choix (use-bascule-couche) et se replie au-dessus du texte ;
 * vers la planche, le paravent attend qu'elle soit arrivee, puis se deplie
 * sous le texte d'accueil, et la vraie planche prend la place.
 *
 * Le pli est pose image par image, en style en ligne : le mode recit coupe
 * toutes les animations CSS de la page (globals.css), et c'est vers lui que
 * le paravent se replie.
 */
function copier(modele: HTMLElement, i: number, largeur: number, total: number): HTMLElement {
  const copie = modele.cloneNode(true) as HTMLElement;
  // Une copie n'est pas la planche : ni ses marques, ni ses passages.
  for (const a of ["data-amatl", "data-bascule", "data-part"]) copie.removeAttribute(a);
  copie.querySelectorAll("[data-bascule]").forEach((el) => el.remove());
  Object.assign(copie.style, {
    position: "absolute",
    inset: "auto",
    left: `${-i * largeur}px`,
    top: "0",
    width: `${total}px`,
    height: "100%",
    zIndex: "auto",
    opacity: "1",
  });
  return copie;
}

export default function Paravent({ sens, source, finir }: { sens: Sens; source: HTMLElement | null; finir: () => void }) {
  const hote = useRef<HTMLDivElement>(null);

  // Avant la premiere image : sans quoi le texte se montrerait une image
  // avant que le paravent ne le couvre.
  useLayoutEffect(() => {
    const el = hote.current;
    if (!el) return;
    let image = 0;
    let arrete = false;
    const total = el.clientWidth;
    const largeur = total / PANNEAUX;
    const panneaux: { panneau: HTMLElement; ombre: HTMLElement }[] = [];

    const plier = () => {
      const poserAngle = (angle: number) =>
        panneaux.forEach((p, i) => {
          const q = panneau(i, angle, largeur);
          p.panneau.style.transform = `translate3d(${q.x}px, 0, ${q.z}px) rotateY(${q.rotation}deg)`;
          p.ombre.style.opacity = String(q.ombre);
        });
      poserAngle(angleDePli(0, sens));
      // Le pli part apres la premiere image peinte des panneaux : la peindre
      // coute (les masques de la planche de nuit, quatre fois : 0,4 s mesure
      // le 30/12), et ce temps mangeait tout le pli.
      image = requestAnimationFrame(() => {
        image = requestAnimationFrame((depart) => {
          const poser = (maintenant: number) => {
            if (arrete) return;
            const t = (maintenant - depart) / DUREE_PARAVENT;
            poserAngle(angleDePli(t, sens));
            if (t >= 1) finir();
            else image = requestAnimationFrame(poser);
          };
          poser(depart);
        });
      });
    };

    const monter = (modele: HTMLElement) => {
      for (let i = 0; i < PANNEAUX; i++) {
        const p = document.createElement("div");
        p.className = styles.panneau;
        p.dataset.panneau = String(i);
        p.style.left = `${i * largeur}px`;
        p.style.width = `${largeur}px`;
        p.append(copier(modele, i, largeur, total));
        // Le grain du papier de la face claire vit au-dessus de la planche
        // (globals.css, .grainAmate) : sans lui, les panneaux paliraient.
        const grain = document.createElement("div");
        grain.className = `grainAmate ${styles.grain}`;
        grain.style.backgroundPosition = `${-i * largeur}px 0`;
        p.append(grain);
        const ombre = document.createElement("div");
        ombre.className = styles.ombre;
        p.append(ombre);
        el.append(p);
        panneaux.push({ panneau: p, ombre });
      }
      plier();
    };

    if (source) monter(source);
    else {
      // Vers la planche : elle arrive (son premier fichier se charge), puis pose
      // sa premiere image (son cadrage, `data-forme`) ; au plus ATTENTE_PLANCHE.
      // Copiee avant, elle montrait le cadrage par defaut de son fichier.
      const debut = performance.now();
      let imagesDepuis = 0;
      const guetter = () => {
        if (arrete) return;
        const planche = document.querySelector<HTMLElement>("[data-amatl]");
        if (planche?.querySelector("svg.amatl-planche")) imagesDepuis++;
        if (planche && (planche.querySelector("[data-forme]") || imagesDepuis > 3)) monter(planche);
        else if (performance.now() - debut > ATTENTE_PLANCHE) finir();
        else image = requestAnimationFrame(guetter);
      };
      guetter();
    }
    return () => {
      arrete = true;
      cancelAnimationFrame(image);
      el.replaceChildren();
    };
  }, [sens, source, finir]);

  return <div ref={hote} className={`${styles.paravent} ${sens === "replie" ? styles.replie : styles.deplie}`} data-paravent={sens} aria-hidden="true" />;
}
