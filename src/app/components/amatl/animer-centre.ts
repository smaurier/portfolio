import { BRAS, cadrageCentre, colonneCentre, partitionCentre, STATIONS } from "@/lib/amatl/centre";
import { borne, echelleCartouche, placeCartouche } from "@/lib/amatl/moteur";
import { creerCalage } from "./calage-planche";
import { creerFace, creerSouffle } from "./face";
import { Peinture } from "./peinture";

/**
 * LA PLANCHE DU CENTRE, POSEE SUR LE SITE (12/12/2026, K4). Ce que le recit
 * decide vit dans lib/amatl/centre (pur, teste) ; ici, on l'applique au
 * dessin, a chaque image ou le progres, l'ecran ou la face ont change.
 *
 * Ce que la planche d'essai avait et que le site a deja, et qui n'est donc
 * pas ici : la legende (le texte des chapitres), les boutons de face et de
 * mouvement (la face du site, la pause de la barre), l'indicateur de pas (la
 * jauge du recit). Le progres est celui de la page, le meme que suit la
 * scene 3D.
 *
 * `entrees` : ce que le site fournit, relu a chaque image. Rend de quoi tout
 * arreter (le demontage).
 */
export type EntreesPlanche = {
  progres: () => number;
  nuit: () => boolean;
  reduit: () => boolean;
  calme: () => boolean;
};

const CYCLE_FEU = ["haut", "vent", "haut", "bas"];

export function animerCentre(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  const montrer = (id: string, pose: string) =>
    svg.querySelectorAll<SVGElement>(`#am-${id} use[data-p]`).forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  const peinture = new Peinture(svg, entrees.reduit);
  const face = creerFace(cadre, entrees.nuit, entrees.reduit);
  const calage = creerCalage(svg);
  const cartouches = [...svg.querySelectorAll<SVGGElement>(".etiquette")].map((el) => ({ el, cx: +el.dataset.cx!, cy: +el.dataset.cy!, w: +el.dataset.w! }));
  let dernier = "";
  const souffle = creerSouffle({ debout: "regard", broute: "debout" }, entrees.calme, () => (dernier = ""));

  // Le feu danse ; la pause du site le pose.
  let feuPose = "haut";
  let feuVisible = true;
  let i = 0;
  const feu = window.setInterval(() => {
    const pose = entrees.calme() ? "haut" : CYCLE_FEU[i++ % 4];
    if (pose !== feuPose) {
      feuPose = pose;
      if (feuVisible) montrer("feu", feuPose);
    }
  }, 260);

  let raf = 0;
  function image() {
    raf = requestAnimationFrame(image);
    face.suivre(entrees.calme());
    const t = borne(entrees.progres());
    const w = cadre.clientWidth;
    const h = Math.max(1, cadre.clientHeight);
    const cle = `${t.toFixed(4)}|${w}|${h}|${face.nuitK().toFixed(3)}|${souffle.cle()}|${calage.cle()}`;
    if (cle === dernier) return;
    dernier = cle;
    poser(t, w, h);
  }

  function poser(t: number, w: number, h: number) {
    const e = partitionCentre(t);
    const { portrait, vb } = cadrageCentre(t, w / h, face.nuitK());
    const forme = portrait ? "colonne" : "croix";
    if (cadre.dataset.forme !== forme) cadre.dataset.forme = forme;
    svg.setAttribute("viewBox", vb.map((n) => n.toFixed(1)).join(" "));
    const k = echelleCartouche(Math.min(w / vb[2], h / vb[3]));
    for (const c of cartouches) c.el.setAttribute("transform", placeCartouche(vb, k, c));

    // La colonne : la route descend au fil du IV et ouvre les stations l'une apres l'autre.
    const col = colonneCentre(t);
    $("r-tronc")?.setAttribute("height", col.troncHaut.toFixed(1));
    $("cn-tronc")?.querySelectorAll("circle").forEach((s) => s.setAttribute("opacity", +s.getAttribute("cy")! <= col.bas ? "1" : "0"));
    for (const s of STATIONS) {
      const us = col.stations[s.id];
      const rs = $(`r-st-${s.id}`);
      rs?.setAttribute("width", (240 * us).toFixed(1));
      rs?.setAttribute("x", (s.cote > 0 ? 500 : 500 - 240 * us).toFixed(1));
      $(`e-st-${s.id}`)?.setAttribute("opacity", us >= 1 ? "1" : "0");
      peinture.peindre(`pa-${s.id}`, us > 0.5);
      $(`cn-st-${s.id}`)?.querySelectorAll("circle").forEach((x, j, tous) => x.setAttribute("opacity", us >= (j + 1) / tous.length ? "1" : "0"));
    }

    // La pierre se pose depuis le centre ; les routes de la croisee s'ouvrent.
    const rp = $("r-pierre");
    rp?.setAttribute("x", String(500 - 290 * e.pierre));
    rp?.setAttribute("width", String(580 * e.pierre));
    for (const b of BRAS) {
      const u = e.bras[b];
      const rb = $(`r-${b}`);
      if (b === "N") { rb?.setAttribute("y", String(352 - 330 * u)); rb?.setAttribute("height", String(330 * u)); }
      if (b === "S") { rb?.setAttribute("y", "727"); rb?.setAttribute("height", String(263 * u)); }
      if (b === "E") { rb?.setAttribute("x", "790"); rb?.setAttribute("width", String(210 * u)); }
      if (b === "W") { rb?.setAttribute("x", String(210 - 210 * u)); rb?.setAttribute("width", String(210 * u)); }
      $(`e-${b}`)?.setAttribute("opacity", u >= 1 ? "1" : "0");
      peinture.peindre(`a-${b}`, u > 0.55);
      const cn = $(`cn-${b}`);
      const fil = cn?.querySelector<SVGElement>(".fil");
      if (fil) fil.style.strokeDashoffset = (1 - u).toFixed(3);
      cn?.querySelectorAll("circle").forEach((s, j, tous) => s.setAttribute("opacity", u >= (j + 1) / tous.length ? "1" : "0"));
    }

    e.mais.forEach((m, j) => montrer(`mais${j + 1}`, m));
    montrer("cerf", calage.pose() ?? souffle.pose(e.cerf));
    $("cerf-g")?.setAttribute("transform", `translate(${e.x} 0)`);
    feuVisible = e.feu;
    montrer("feu", feuVisible ? feuPose : "rien");
    $("herbe")?.setAttribute("visibility", e.herbe ? "visible" : "hidden");
    peinture.peindre("pierre", e.pierre > 0.3);
    peinture.peindre("mais1", e.mais[0] !== "rien");
    peinture.peindre("mais2", e.mais[1] !== "rien");
    peinture.peindre("feu", e.feu);
    peinture.peindre("herbe", e.herbe);
    peinture.peindre("cerf", true);
    calage.poser();
  }

  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    clearInterval(feu);
    face.arreter();
    souffle.arreter();
    peinture.arreter();
  };
}
