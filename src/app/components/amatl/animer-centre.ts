import { BRAS, cadrageCentre, colonneCentre, partitionCentre, STATIONS } from "@/lib/amatl/centre";
import { borne, douce, echelleCartouche, placeCartouche } from "@/lib/amatl/moteur";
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

const RELEVE: Record<string, string> = { debout: "regard", broute: "debout" };
const CYCLE_FEU = ["haut", "vent", "haut", "bas"];

export function animerCentre(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  const montrer = (id: string, pose: string) =>
    svg.querySelectorAll<SVGElement>(`#am-${id} use[data-p]`).forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  const peinture = new Peinture(svg, entrees.reduit, () => cadre.dataset.face === "nuit");
  const cartouches = [...svg.querySelectorAll<SVGGElement>(".etiquette")].map((el) => ({ el, cx: +el.dataset.cx!, cy: +el.dataset.cy!, w: +el.dataset.w! }));
  const minuteurs: number[] = [];
  const plusTard = (ms: number, f: () => void) => minuteurs.push(window.setTimeout(f, ms));

  // --- La face : celle du site. La bascule fait glisser le cadrage (nuitK) et defait ou refait la peinture.
  let nuitK = entrees.nuit() ? 1 : 0;
  let glisse = 0;
  function allerNuitK(cible: number) {
    const de = nuitK;
    const t0 = performance.now();
    cancelAnimationFrame(glisse);
    const pas = (now: number) => {
      const u = borne((now - t0) / 1800);
      nuitK = de + (cible - de) * douce(u);
      if (u < 1) glisse = requestAnimationFrame(pas);
    };
    glisse = requestAnimationFrame(pas);
  }
  function basculer(versNuit: boolean) {
    minuteurs.splice(0).forEach(clearTimeout);
    if (entrees.reduit()) {
      nuitK = versNuit ? 1 : 0;
      cadre.dataset.face = versNuit ? "nuit" : "jour";
      cadre.dataset.ciel = versNuit ? "deplie" : "plie";
      delete cadre.dataset.transition;
      peinture.basculer(versNuit);
      return;
    }
    allerNuitK(versNuit ? 1 : 0);
    cadre.dataset.transition = versNuit ? "crepuscule" : "1";
    if (versNuit) {
      peinture.basculer(true);
      cadre.dataset.face = "nuit";
      cadre.dataset.ciel = "plie";
      plusTard(700, () => (cadre.dataset.ciel = "deplie"));
      plusTard(3600, () => delete cadre.dataset.transition);
    } else {
      cadre.dataset.ciel = "plie";
      plusTard(900, () => {
        cadre.dataset.transition = "aube";
        cadre.dataset.face = "jour";
        peinture.basculer(false);
      });
      plusTard(4200, () => delete cadre.dataset.transition);
    }
  }
  cadre.dataset.face = entrees.nuit() ? "nuit" : "jour";
  cadre.dataset.ciel = "plie";
  if (entrees.nuit()) plusTard(entrees.reduit() ? 0 : 500, () => (cadre.dataset.ciel = "deplie"));

  // --- La planche reste vivante : le feu danse, le cerf releve la tete. La pause du site fige tout.
  let feuPose = "haut";
  let feuVisible = true;
  let i = 0;
  let poseBase = "debout";
  let souffle: { de: string; pose: string; fin: number } | null = null;
  let dernier = "";
  const feu = window.setInterval(() => {
    const pose = entrees.calme() ? "haut" : CYCLE_FEU[i++ % 4];
    if (pose !== feuPose) {
      feuPose = pose;
      if (feuVisible) montrer("feu", feuPose);
    }
  }, 260);
  let respiration = 0;
  const respirer = () => {
    respiration = window.setTimeout(() => {
      if (!entrees.calme() && RELEVE[poseBase]) {
        souffle = { de: poseBase, pose: RELEVE[poseBase], fin: performance.now() + 1500 + Math.random() * 600 };
        dernier = "";
      }
      respirer();
    }, 5000 + Math.random() * 5000);
  };
  respirer();

  // --- Une image : on ne repose que ce qui a change (progres, ecran, face, souffle).
  let nuitVue = entrees.nuit();
  let raf = 0;
  function image() {
    raf = requestAnimationFrame(image);
    const n = entrees.nuit();
    if (n !== nuitVue) {
      nuitVue = n;
      basculer(n);
    }
    if (souffle && performance.now() >= souffle.fin) souffle = null;
    const t = borne(entrees.progres());
    const w = cadre.clientWidth;
    const h = Math.max(1, cadre.clientHeight);
    const cle = `${t.toFixed(4)}|${w}|${h}|${nuitK.toFixed(3)}|${souffle ? souffle.pose : ""}|${entrees.calme()}`;
    if (cle === dernier) return;
    dernier = cle;
    poser(t, w / h, w, h);
  }

  function poser(t: number, aspect: number, w: number, h: number) {
    const e = partitionCentre(t);
    const { portrait, vb } = cadrageCentre(t, aspect, nuitK);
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
    poseBase = e.cerf;
    montrer("cerf", souffle && souffle.de === e.cerf ? souffle.pose : e.cerf);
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
  }

  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(glisse);
    clearInterval(feu);
    clearTimeout(respiration);
    minuteurs.splice(0).forEach(clearTimeout);
    peinture.arreter();
  };
}
