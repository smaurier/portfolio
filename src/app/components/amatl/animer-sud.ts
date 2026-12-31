import { borne, decalerVue } from "@/lib/amatl/moteur";
import { COLIBRIS, DUREE_CHUTE, etatSud, prochainFeu, teinteSud, traitEnChute, type Feu } from "@/lib/amatl/sud";
import type { EntreesPlanche } from "./animer-centre";
import { creerCalage } from "./calage-planche";
import { creerFace, creerSouffle } from "./face";
import { Peinture } from "./peinture";

const CYCLE_FEU = ["haut", "vent", "haut", "bas"];

/**
 * LA PLANCHE DU SUD, POSEE SUR LA PAGE PROJETS (12/12/2026, K4). Ce que le
 * recit decide vit dans lib/amatl/sud (pur, teste) ; ici, on l'applique, et
 * on mene ce qui prend son temps hors du defilement : la chute du trait de
 * feu, les feux de la frise qui dansent, les ailes des colibris. Le cahier :
 * section 9.
 */
export function animerSud(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  const montrer = (id: string, pose: string) =>
    svg.querySelectorAll<SVGElement>(`#am-${id} use[data-p]`).forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  const peinture = new Peinture(svg, entrees.reduit, "lavis");
  const face = creerFace(cadre, entrees.nuit, entrees.reduit);
  const calage = creerCalage(svg);
  let dernier = "";
  const souffle = creerSouffle({ debout: "regard" }, entrees.calme, () => (dernier = ""));
  const trait = $("trait");

  // --- Le feu : "attend", "tombe" (le trait descend du soleil), "trace" (les feux s'allument le long de la
  // frise et la turquoise reste).
  let feu: Feu = "attend";
  let chute = 0;
  const poserFeu = (f: Feu) => {
    feu = f;
    cadre.dataset.feu = f;
    dernier = "";
  };
  function tomber() {
    poserFeu("tombe");
    const t0 = performance.now();
    const pas = (now: number) => {
      if (feu !== "tombe" || !trait) return trait?.setAttribute("opacity", "0");
      const u = Math.min(1, (now - t0) / DUREE_CHUTE);
      const m = traitEnChute(u);
      trait.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rotation.toFixed(1)}) scale(${m.echelle.toFixed(2)})`);
      trait.setAttribute("opacity", "1");
      if (u < 1) chute = requestAnimationFrame(pas);
      else {
        trait.setAttribute("opacity", "0");
        poserFeu("trace");
      }
    };
    chute = requestAnimationFrame(pas);
  }
  function suivreFeu(t: number) {
    const suivant = prochainFeu(feu, t, entrees.reduit());
    if (suivant === feu) return;
    if (suivant === "tombe") return tomber();
    cancelAnimationFrame(chute);
    trait?.setAttribute("opacity", "0");
    poserFeu(suivant);
  }

  // --- La planche reste vivante : les feux de la frise dansent, les colibris battent des ailes. La pause les fige.
  let i = 0;
  const danse = window.setInterval(() => {
    if (entrees.calme() || feu !== "trace") return;
    i++;
    for (let k = 0; k < 5; k++) montrer(`feu${k}`, CYCLE_FEU[(i + k) % 4]);
  }, 260);
  let colibrisLa = false;
  const ailes = window.setInterval(() => {
    const battre = colibrisLa && !entrees.calme();
    const pose = battre && Math.floor(performance.now() / 70) % 2 ? "bas" : "haut";
    for (const c of COLIBRIS) montrer(c.id, pose);
  }, 70);

  let raf = 0;
  function image() {
    raf = requestAnimationFrame(image);
    face.suivre(entrees.calme());
    const t = borne(entrees.progres());
    suivreFeu(t);
    const w = cadre.clientWidth;
    const h = Math.max(1, cadre.clientHeight);
    const cle = `${t.toFixed(4)}|${w}|${h}|${face.nuitK().toFixed(3)}|${souffle.cle()}|${feu}|${calage.cle()}`;
    if (cle === dernier) return;
    dernier = cle;
    poser(t, w, h);
  }

  function poser(t: number, w: number, h: number) {
    const e = etatSud(t, w / h, face.nuitK());
    const forme = e.portrait ? "haute" : "large";
    if (cadre.dataset.forme !== forme) cadre.dataset.forme = forme;
    // Au bureau, le sujet aux deux tiers, comme celui de la scene (lib/amatl/moteur, decalerVue).
    svg.setAttribute("viewBox", decalerVue(e.vb, w, h).map((n) => n.toFixed(1)).join(" "));
    // Le soleil monte au zenith (en style : la regle d'attente du CSS l'emporterait sur l'attribut).
    const soleil = $("soleil-monte");
    if (soleil) soleil.style.transform = `translate(${e.soleil[0].toFixed(1)}px,${e.soleil[1].toFixed(1)}px)`;
    $("etoiles")?.style.setProperty("--u", e.fuite.toFixed(3));
    const { couleur, opacite } = teinteSud(t);
    $("ciel-lavis")?.setAttribute("fill", couleur);
    $("ciel-lavis")?.setAttribute("fill-opacity", opacite.toFixed(2));
    // La route de l'Ouest s'ouvre a la fin.
    $("r-ouest")?.setAttribute("width", (210 * e.route).toFixed(1));
    $("r-ouest-h")?.setAttribute("height", (260 * e.route).toFixed(1));
    for (const id of ["ouest", "ouest-h"]) {
      $(`cn-${id}`)?.querySelectorAll("circle").forEach((s, j, tous) => s.setAttribute("opacity", e.route >= (j + 1) / tous.length ? "1" : "0"));
    }
    // Les colibris viennent aux fleurs du nopal (display, pas visibility : un enfant marque visible percerait).
    colibrisLa = e.vol > 0;
    COLIBRIS.forEach((c, k) => {
      const el = $(c.id);
      if (!el) return;
      el.setAttribute("transform", `translate(${e.colibris[k][0].toFixed(1)} ${e.colibris[k][1].toFixed(1)})`);
      el.style.display = colibrisLa ? "" : "none";
    });
    montrer("cerf", calage.pose() ?? souffle.pose(e.cerf));
    for (const [id, oui] of Object.entries(e.peints)) peinture.peindre(id, oui);
    calage.poser();
  }

  // Arrive au-dela de la frappe (une page rechargee), la trace est deja la.
  poserFeu(prochainFeu("attend", borne(entrees.progres()), true));
  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(chute);
    clearInterval(danse);
    clearInterval(ailes);
    face.arreter();
    souffle.arreter();
    peinture.arreter();
  };
}
