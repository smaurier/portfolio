import { dardEnVol, DUREE_VOLEE, etatEst, NOMBRE_DARDS, PEINTS_EN_GEL, prochainGel, teinteEst, type Gel } from "@/lib/amatl/est";
import { borne, decalerVue } from "@/lib/amatl/moteur";
import type { EntreesPlanche } from "./animer-centre";
import { creerCalage } from "./calage-planche";
import { creerFace, creerSouffle } from "./face";
import { Peinture } from "./peinture";

/**
 * LA PLANCHE DE L'EST, POSEE SUR LA PAGE SERVICES (12/12/2026, K4). Ce que
 * le recit decide vit dans lib/amatl/est (pur, teste) ; ici, on l'applique,
 * et on mene la seule chose qui prend son temps hors du defilement : la
 * volee des dards, qui rompt la glace. Le cahier : section 8.
 */
export function animerEst(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  const montrer = (id: string, pose: string) =>
    svg.querySelectorAll<SVGElement>(`#am-${id} use[data-p]`).forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  const peinture = new Peinture(svg, entrees.reduit);
  const face = creerFace(cadre, entrees.nuit, entrees.reduit);
  const calage = creerCalage(svg);
  let dernier = "";
  const souffle = creerSouffle({ debout: "regard" }, entrees.calme, () => (dernier = ""));
  const dards = [...Array(NOMBRE_DARDS)].map((_, k) => $(`dard-${k}`));
  const cacherDards = () => dards.forEach((d) => d?.setAttribute("opacity", "0"));

  // --- Le gel : "pris" (la glace tient), "volee" (les dards volent), "eclate".
  let gel: Gel = "rien";
  let volee = 0;
  const poserGel = (g: Gel) => {
    gel = g;
    cadre.dataset.gel = g === "volee" ? "pris" : g;
    dernier = "";
  };
  function lancerVolee() {
    poserGel("volee");
    const t0 = performance.now();
    const pas = (now: number) => {
      if (gel !== "volee") return cacherDards();
      const ms = now - t0;
      dards.forEach((el, k) => {
        const d = dardEnVol(k, ms);
        if (!el) return;
        if (!d) return el.setAttribute("opacity", "0");
        el.setAttribute("transform", `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.angle.toFixed(1)}) scale(.8)`);
        el.setAttribute("opacity", d.opacite.toFixed(2));
      });
      if (ms < DUREE_VOLEE) volee = requestAnimationFrame(pas);
      else {
        cacherDards();
        poserGel("eclate");
      }
    };
    volee = requestAnimationFrame(pas);
  }
  function suivreGel(t: number) {
    const suivant = prochainGel(gel, t, entrees.reduit());
    if (suivant === gel) return;
    if (suivant === "volee") return lancerVolee();
    cancelAnimationFrame(volee);
    cacherDards();
    // Le regel : la glace se reforme sur place, la couleur se retire (le soleil et l'arbre du Sud la gardent).
    if (suivant === "pris" && gel !== "rien") peinture.defaire(PEINTS_EN_GEL);
    poserGel(suivant);
  }

  let raf = 0;
  function image() {
    raf = requestAnimationFrame(image);
    face.suivre(entrees.calme());
    const t = borne(entrees.progres());
    if (gel !== "rien") suivreGel(t);
    const w = cadre.clientWidth;
    const h = Math.max(1, cadre.clientHeight);
    const cle = `${t.toFixed(4)}|${w}|${h}|${face.nuitK().toFixed(3)}|${souffle.cle()}|${gel}|${calage.cle()}`;
    if (cle === dernier) return;
    dernier = cle;
    poser(t, w, h);
  }

  function poser(t: number, w: number, h: number) {
    const chaud = gel === "eclate";
    const e = etatEst(t, w / h, face.nuitK(), chaud);
    const forme = e.portrait ? "haute" : "large";
    if (cadre.dataset.forme !== forme) cadre.dataset.forme = forme;
    // Au bureau, le sujet aux deux tiers, comme celui de la scene (lib/amatl/moteur, decalerVue).
    svg.setAttribute("viewBox", decalerVue(e.vb, w, h).map((n) => n.toFixed(1)).join(" "));
    const soleil = $("soleil-monte");
    if (soleil) soleil.style.transform = `translateY(${e.soleilBas.toFixed(1)}px)`;
    const { couleur, opacite } = teinteEst(t);
    $("ciel-lavis")?.setAttribute("fill", couleur);
    $("ciel-lavis")?.setAttribute("fill-opacity", opacite.toFixed(2));
    const venus = $("venus");
    if (venus) {
      if (e.venusParu) venus.classList.add("paru");
      venus.style.opacity = e.venus.toFixed(2);
    }
    // La route du Sud s'ouvre a la fin.
    $("r-sud")?.setAttribute("width", (210 * e.route).toFixed(1));
    $("r-sud-h")?.setAttribute("height", (260 * e.route).toFixed(1));
    for (const id of ["sud", "sud-h"]) {
      $(`cn-${id}`)?.querySelectorAll("circle").forEach((s, j, tous) => s.setAttribute("opacity", e.route >= (j + 1) / tous.length ? "1" : "0"));
    }
    // Le mais : gele et courbe tant que la glace tient, droit et vert apres.
    montrer("gel1", chaud ? "rien" : "gele");
    montrer("gel2", chaud ? "rien" : "gele");
    montrer("mais1", chaud ? "adulte" : "rien");
    montrer("mais2", chaud ? "adulte" : "rien");
    // Pris dans la glace, le cerf ne quitte pas son bloc : pas de calage.
    montrer("cerf", (chaud && calage.pose()) || (chaud ? souffle.pose(e.cerf) : e.cerf));
    for (const [id, oui] of Object.entries(e.peints)) peinture.peindre(id, oui);
    calage.poser(chaud);
  }

  // L'arrivee : le monde est deja la, en traits ; la glace se forme dessus (le givre monte du sol). Arrive
  // au-dela de l'eclatement (une page rechargee), la glace est deja rompue.
  let arrivee = 0;
  if (borne(entrees.progres()) >= 0.5 || entrees.reduit()) poserGel(prochainGel("pris", borne(entrees.progres()), true));
  else arrivee = requestAnimationFrame(() => (arrivee = requestAnimationFrame(() => poserGel("pris"))));
  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(volee);
    cancelAnimationFrame(arrivee);
    face.arreter();
    souffle.arreter();
    peinture.arreter();
  };
}
