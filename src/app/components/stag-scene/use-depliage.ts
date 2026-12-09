"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import { ORDRE_DU_SOLEIL, avancer, cibleDepliage, nomLeve, pointEnVol, volDuPoint } from "@/lib/depliage";
import { allumee } from "@/lib/etincelle";
import { etatBloc, type Fenetre } from "@/lib/partition-texte";
import type { FlyingDirection, ScreenPoint } from "@/lib/foyer";
import { vaciller } from "./etincelle";

type Trajet = { depart: ScreenPoint; arrivee: ScreenPoint; tailleDepart: number; tailleArrivee: number };
type Geometrie = { centre: ScreenPoint; trajets: Record<FlyingDirection, Trajet> };

const milieu = (r: DOMRect): ScreenPoint => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/**
 * LE DEPLIAGE DE LA BOUSSOLE, a l'ecran (09/12, E1 tranche 3). La mecanique
 * est dans lib/depliage ; ici, a chaque image : la cible lue dans la fenetre
 * de la rose, d qui avance, et l'etat pose sur le DOM sans etat React. Les
 * volants vivent dans leur propre calque, hors de la rose : le repli se voit
 * pendant que la rose s'efface.
 *
 * Les positions se mesurent a chaque image du vol, et seulement pendant le
 * vol : la boussole bouge en bas de page (la bande la pousse, globals.css),
 * le point la suit. Au repos, rien n'est lu. Sur la racine, deux attributs pour le CSS : `data-depliage` (la boussole
 * reste a l'ecran sur telephone, le geste en part) et `data-sortis` (les
 * points qui ont quitte la boussole s'y eteignent).
 */
export function useDepliage(
  roseRef: RefObject<HTMLElement | null>,
  volantsRef: RefObject<HTMLElement | null>,
  fenetre: Fenetre,
  progressRef: MutableRefObject<number>,
  reducedMotionRef: MutableRefObject<boolean>,
): void {
  useEffect(() => {
    const racine = document.documentElement;
    let d = 0;
    let ecrit = -1;
    const poses = new Set<FlyingDirection>();
    let dernier = performance.now();
    let image = 0;

    const mesurer = (rose: HTMLElement): Geometrie | null => {
      const trajets = {} as Record<FlyingDirection, Trajet>;
      const arrivees = {} as Record<FlyingDirection, ScreenPoint>;
      for (const dir of ORDRE_DU_SOLEIL) {
        const point = rose.querySelector<HTMLElement>(`[data-point="${dir}"]`);
        if (!point) return null;
        const r = point.getBoundingClientRect();
        arrivees[dir] = milieu(r);
        // Une boussole absente (menu ouvert, page sans elle) : le point
        // nait sur le cerf, il ne part pas du coin.
        const cellule = document.querySelector<HTMLElement>(`[data-compass-direction="${dir}"]`);
        const rc = cellule?.getBoundingClientRect();
        const taille = cellule ? parseFloat(getComputedStyle(cellule, "::before").width) || 6 : 0;
        trajets[dir] = { depart: rc && rc.width > 0 ? milieu(rc) : arrivees[dir], arrivee: arrivees[dir], tailleDepart: taille, tailleArrivee: r.width || 14 };
      }
      // Le centre de la rose, la ou se tient le cerf.
      const centre = {
        x: (arrivees.dore.x + arrivees.cendre.x) / 2,
        y: (arrivees.turquoise.y + arrivees.obsidienne.y) / 2,
      };
      for (const dir of ORDRE_DU_SOLEIL) {
        if (trajets[dir].tailleDepart === 0) trajets[dir].depart = centre;
      }
      return { centre, trajets };
    };

    const rendre = (rose: HTMLElement, volants: HTMLElement, reduit: boolean) => {
      const sortis: string[] = [];
      let geometrie: Geometrie | null | undefined;
      for (const dir of ORDRE_DU_SOLEIL) {
        const v = volDuPoint(d, dir);
        const point = rose.querySelector<HTMLElement>(`[data-point="${dir}"]`);
        const nom = rose.querySelector<HTMLElement>(`[data-nom="${dir}"]`);
        const volant = volants.querySelector<HTMLElement>(`[data-volant="${dir}"]`);
        const pose = v >= 1;
        if (point) point.style.opacity = pose ? "1" : "0";
        // Posee, l'etincelle vacille (lib/etincelle) ; pas d'emblee en
        // mouvement reduit, ou la rose est deja la.
        if (pose && !poses.has(dir) && !reduit) vaciller(point, reduit);
        if (pose) poses.add(dir);
        else poses.delete(dir);
        if (nom) nom.style.opacity = String(nomLeve(d, dir));
        if (!reduit && v > 0) sortis.push(dir);
        if (!volant) continue;
        // Braise au depart, etincelle passe le cerf ; au repli, elle s'y eteint.
        const allume = !reduit && allumee(v);
        if (allume && volant.dataset.allume === undefined) volant.dataset.allume = "";
        else if (!allume && volant.dataset.allume !== undefined) delete volant.dataset.allume;
        if (reduit || v <= 0 || v >= 1) {
          volant.style.opacity = "0";
          continue;
        }
        if (geometrie === undefined) geometrie = mesurer(rose);
        if (!geometrie) continue;
        const t = geometrie.trajets[dir];
        const p = pointEnVol(t.depart, geometrie.centre, t.arrivee, v);
        const taille = t.tailleDepart + (t.tailleArrivee - t.tailleDepart) * v;
        volant.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${(taille / 14).toFixed(3)})`;
        volant.style.opacity = "1";
      }
      const etat = reduit || d === 0 ? null : d === 1 ? "deplie" : "en-vol";
      if (etat === null) delete racine.dataset.depliage;
      else if (racine.dataset.depliage !== etat) racine.dataset.depliage = etat;
      const liste = sortis.join(" ");
      if (!liste) delete racine.dataset.sortis;
      else if (racine.dataset.sortis !== liste) racine.dataset.sortis = liste;
    };

    const tick = (maintenant: number) => {
      const dt = (maintenant - dernier) / 1000;
      dernier = maintenant;
      const rose = roseRef.current;
      const volants = volantsRef.current;
      if (rose && volants) {
        const reduit = reducedMotionRef.current;
        if (reduit) d = 1;
        else {
          const pret = racine.dataset.foyer === "done";
          const cible = pret ? cibleDepliage(etatBloc(progressRef.current, fenetre).phase) : 0;
          d = avancer(d, cible, dt);
        }
        // En vol, on rend a chaque image (la boussole peut bouger) ; au
        // repos, seulement quand l'etat change.
        const cle = reduit ? 2 : d;
        if (cle !== ecrit || (d > 0 && d < 1)) {
          rendre(rose, volants, reduit);
          ecrit = cle;
        }
      }
      image = requestAnimationFrame(tick);
    };
    image = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(image);
      delete racine.dataset.depliage;
      delete racine.dataset.sortis;
    };
  }, [roseRef, volantsRef, fenetre, progressRef, reducedMotionRef]);
}
