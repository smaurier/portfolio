import { borne, decalerVue } from "@/lib/amatl/moteur";
import { etatOuest, teinteOuest } from "@/lib/amatl/ouest";
import type { EntreesPlanche } from "./animer-centre";
import { creerCalage } from "./calage-planche";
import { creerFace, creerSouffle } from "./face";
import { Peinture } from "./peinture";

/**
 * LA PLANCHE DE L'OUEST, POSEE SUR LA PAGE CONTACT (12/12/2026, K4). Ce que
 * le recit decide vit dans lib/amatl/ouest (pur, teste) ; ici, on
 * l'applique. Le vent qui porte les feuilles et plie le mais est en CSS.
 * Le cahier : section 10.
 */
export function animerOuest(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  const montrer = (id: string, pose: string) =>
    svg.querySelectorAll<SVGElement>(`#am-${id} use[data-p]`).forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  // La couleur s'en va avec la lumiere : elle se retire en lavis.
  const peinture = new Peinture(svg, entrees.reduit, "lavis");
  const face = creerFace(cadre, entrees.nuit, entrees.reduit);
  const calage = creerCalage(svg);
  let dernier = "";
  const souffle = creerSouffle({ debout: "regard" }, entrees.calme, () => (dernier = ""));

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
    const e = etatOuest(t, w / h, face.nuitK());
    const forme = e.portrait ? "haute" : "large";
    if (cadre.dataset.forme !== forme) cadre.dataset.forme = forme;
    // Au bureau, le sujet aux deux tiers, comme celui de la scene (lib/amatl/moteur, decalerVue).
    svg.setAttribute("viewBox", decalerVue(e.vb, w, h).map((n) => n.toFixed(1)).join(" "));
    // Le soleil descend et entre dans la terre (en style : la regle d'attente du CSS l'emporterait sur l'attribut).
    const soleil = $("soleil-descend");
    if (soleil) soleil.style.transform = `translate(${e.soleil[0].toFixed(1)}px,${e.soleil[1].toFixed(1)}px)`;
    const { couleur, opacite } = teinteOuest(t);
    $("ciel-lavis")?.setAttribute("fill", couleur);
    $("ciel-lavis")?.setAttribute("fill-opacity", opacite.toFixed(2));
    const etoile = $("etoile-soir");
    if (etoile) etoile.style.opacity = e.etoile.toFixed(2);
    const offrandes = $("offrandes-g");
    if (offrandes) offrandes.style.opacity = e.offrandes.toFixed(2);
    cadre.toggleAttribute("data-soir", e.soir);
    // La route du Nord s'ouvre a la fin.
    $("r-nord")?.setAttribute("width", (210 * e.route).toFixed(1));
    $("r-nord-h")?.setAttribute("height", (260 * e.route).toFixed(1));
    for (const id of ["nord", "nord-h"]) {
      $(`cn-${id}`)?.querySelectorAll("circle").forEach((s, j, tous) => s.setAttribute("opacity", e.route >= (j + 1) / tous.length ? "1" : "0"));
    }
    montrer("cerf", calage.pose() ?? souffle.pose(e.cerf));
    for (const [id, oui] of Object.entries(e.peints)) peinture.peindre(id, oui);
    calage.poser();
  }

  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    face.arreter();
    souffle.arreter();
    peinture.arreter();
  };
}
