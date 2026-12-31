import { borne, decalerVue } from "@/lib/amatl/moteur";
import { etatNord, GOMMES, teinteNord } from "@/lib/amatl/nord";
import type { EntreesPlanche } from "./animer-centre";
import { creerCalage } from "./calage-planche";
import { creerFace, creerSouffle } from "./face";
import { Peinture } from "./peinture";

/**
 * LA PLANCHE DU NORD, POSEE SUR LA PAGE MEMOIRE (12/12/2026, K4). Ce que le
 * recit decide vit dans lib/amatl/nord (pur, teste) ; ici, on l'applique.
 * Le reflet reprend les poses du cerf ; la gomme avance au defilement ; le
 * feu du foyer danse. Les lames et les rides de l'eau sont en CSS. Le
 * cahier : section 11.
 */
export function animerNord(cadre: HTMLElement, svg: SVGSVGElement, entrees: EntreesPlanche): () => void {
  const $ = (id: string) => svg.querySelector<SVGElement>(`#am-${id}`);
  // Une pose se montre au-dessus de l'eau et dans le reflet.
  const montrer = (id: string, pose: string) =>
    svg
      .querySelectorAll<SVGElement>(`#am-${id} use[data-p], #am-${id}-r use[data-p]`)
      .forEach((u) => u.setAttribute("visibility", u.dataset.p === pose ? "visible" : "hidden"));
  const peinture = new Peinture(svg, entrees.reduit, "lavis");
  const face = creerFace(cadre, entrees.nuit, entrees.reduit);
  const calage = creerCalage(svg);
  let dernier = "";
  const souffle = creerSouffle({ debout: "regard" }, entrees.calme, () => (dernier = ""));
  const traits = Object.keys(GOMMES).map((id) => [id, $(`gm-${id}`)] as const);

  // Le feu du foyer danse ; la pause du site le pose.
  let feuPose = "haut";
  let flamme = 0;
  const danser = () => {
    flamme = window.setTimeout(() => {
      const pose = entrees.calme() ? "haut" : feuPose === "haut" ? "bas" : "haut";
      if (pose !== feuPose) {
        feuPose = pose;
        montrer("feu", feuPose);
      }
      danser();
    }, 380 + Math.random() * 260);
  };
  danser();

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
    const e = etatNord(t, w / h, face.nuitK());
    // Au bureau, le sujet aux deux tiers, comme celui de la scene (lib/amatl/moteur, decalerVue).
    svg.setAttribute("viewBox", decalerVue(e.vb, w, h).map((n) => n.toFixed(1)).join(" "));
    const { couleur, opacite } = teinteNord(t);
    $("ciel-lavis")?.setAttribute("fill", couleur);
    $("ciel-lavis")?.setAttribute("fill-opacity", opacite.toFixed(2));
    // Le vent d'obsidienne (II) : les lames passent, et la gomme efface, element apres element.
    const lames = $("lames");
    if (lames) lames.style.opacity = e.lames.toFixed(2);
    for (const [id, trait] of traits) {
      if (!trait) continue;
      trait.style.strokeDashoffset = (1 - e.gommes[id]).toFixed(3);
      // Une passe de longueur nulle laisserait encore un point rond : cachee tant que rien n'est efface.
      trait.style.visibility = e.gommes[id] > 0 ? "visible" : "hidden";
    }
    // La riviere (III), puis ce qui reste (IV).
    if ((cadre.dataset.chiens ?? "") !== e.chiens) {
      if (e.chiens) cadre.dataset.chiens = e.chiens;
      else delete cadre.dataset.chiens;
    }
    // La route du retour s'ouvre a la fin, vers la gauche.
    const largeur = 220 * e.route;
    const r = $("r-route");
    r?.setAttribute("x", (210 - largeur).toFixed(1));
    r?.setAttribute("width", largeur.toFixed(1));
    $("cn-centre")?.querySelectorAll("circle").forEach((s, j, tous) => s.setAttribute("opacity", e.route >= (j + 1) / tous.length ? "1" : "0"));
    montrer("cerf", calage.pose() ?? souffle.pose(e.cerf));
    montrer("feu", feuPose);
    for (const [id, oui] of Object.entries(e.peints)) peinture.peindre(id, oui);
    calage.poser();
  }

  raf = requestAnimationFrame(image);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(flamme);
    face.arreter();
    souffle.arreter();
    peinture.arreter();
  };
}
