import { partDuCalage, piedsDe, TOURNE, transformDuCalage } from "@/lib/trait/calage";
import { finirLeCalage, leCalage } from "../stag-scene/calage-store";

/**
 * LE CERF DE LA PLANCHE, CALE SUR LE CERF 3D (31/12/2026, lib/trait/calage).
 * Chaque planche le demande a chaque image : `cle` (le cerf bouge, l'image
 * change), `pose` (de face tant qu'il tient la place d'un cerf 3D qui nous
 * regardait) et `poser`, apres le cadrage de l'image, qui le met a sa place
 * du moment. Le reflet du Nord (`#am-cerf-r`) a les memes coordonnees : il
 * suit.
 */
export function creerCalage(svg: SVGSVGElement) {
  const cerf = svg.querySelector<SVGGElement>("#am-cerf");
  const cerfs = [cerf, svg.querySelector<SVGGElement>("#am-cerf-r")].filter((e): e is SVGGElement => e !== null);
  let transforme = false;
  const part = () => {
    const c = leCalage();
    return c ? partDuCalage(c.lache === null ? null : performance.now() - c.lache) : 0;
  };
  const poserTransform = (t: string | null) => {
    if (!t && !transforme) return;
    cerfs.forEach((e) => (t ? e.setAttribute("transform", t) : e.removeAttribute("transform")));
    transforme = t !== null;
  };

  /** Le cerf tel qu'il est dessine, dans la pose montree : la boite de son encre. */
  function sien() {
    const u = cerf?.querySelector<SVGUseElement>(".encre-g > use[visibility='visible']");
    if (!u) return null;
    const b = u.getBBox();
    // Une pose du second fichier pas encore arrivee n'a pas de boite : son cadre.
    if (b.height >= 1) return piedsDe({ x: b.x, y: b.y, w: b.width, h: b.height });
    const n = (a: string) => Number(u.getAttribute(a) ?? 0);
    return piedsDe({ x: n("x"), y: n("y"), w: n("width"), h: n("height") });
  }

  return {
    cle: (): string => {
      const k = part();
      return k > 0 ? k.toFixed(3) : "";
    },
    pose: (): "face" | null => (leCalage()?.face && part() > TOURNE ? "face" : null),
    /** `libre` faux : le cerf reste ou la planche le dessine (pris dans la glace de l'Est). */
    poser: (libre = true): void => {
      const c = leCalage();
      const k = part();
      if (c && c.lache !== null && k <= 0) finirLeCalage();
      if (!libre) return poserTransform(null);
      const parent = cerf?.parentElement as unknown as SVGGraphicsElement | null;
      const ctm = parent?.getScreenCTM();
      const s = sien();
      if (!c || k <= 0 || !ctm || !s) return poserTransform(null);
      const inv = ctm.inverse();
      const pieds = new DOMPoint(c.boite.x + c.boite.w / 2, c.boite.y + c.boite.h).matrixTransform(inv);
      poserTransform(transformDuCalage(s, { x: pieds.x, y: pieds.y, h: c.boite.h * Math.hypot(inv.c, inv.d) }, k));
    },
  };
}
