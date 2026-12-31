import type { Page } from "@playwright/test";
import { composer, luminanceRelative, parseCouleurCss, ratioDeContraste } from "../../src/lib/contraste-wcag";

/**
 * LE CERF ET LE TEXTE POSE SUR LA SCENE (29/12, sorti de premier-regard.spec
 * le 30/12 pour la 404, #284 DA-18) : la boite du cerf a l'ecran, la boite
 * des glyphes d'un texte, et le contraste d'un texte sur ce qui passe
 * derriere lui. La page doit etre ouverte avec `?shaders-prod`.
 */

export type Boite = { x: number; y: number; w: number; h: number };
export type Texte = Boite & { nom: string; couleur: string };

/** La boite du cerf a l'ecran, dans sa pose du moment : un maillage skinne
 *  calcule sa boite os compris (three r151+), les bois ont la leur ; le
 *  double du monde d'en bas (sous le sol) n'est pas compte. */
export const boiteDuCerf = (page: Page) =>
  page.evaluate((): Boite | null => {
    type V3 = { x: number; y: number; z: number; clone: () => V3; project: (c: unknown) => V3; applyMatrix4: (m: unknown) => V3 };
    type Obj = {
      name?: string;
      isMesh?: boolean;
      isSkinnedMesh?: boolean;
      boundingBox?: { min: V3; max: V3 } | null;
      computeBoundingBox?: () => void;
      visible: boolean;
      parent: Obj | null;
      matrixWorld: unknown;
      position: { constructor: new (x?: number, y?: number, z?: number) => V3 };
      geometry?: { boundingBox: { min: V3; max: V3 } | null; computeBoundingBox: () => void };
      traverse: (f: (o: Obj) => void) => void;
    };
    const st = (window as unknown as { __nahualR3f?: { scene: Obj; camera: unknown } }).__nahualR3f;
    if (!st) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    st.scene.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      let cerf = false;
      for (let p: Obj | null = o; p; p = p.parent) if (/^stag/i.test(p.name ?? "")) cerf = true;
      if (!cerf) return;
      const V = o.position.constructor;
      let b: { min: V3; max: V3 } | null | undefined;
      if (o.isSkinnedMesh && o.computeBoundingBox) {
        o.computeBoundingBox();
        b = o.boundingBox;
      } else if (o.geometry) {
        o.geometry.computeBoundingBox();
        b = o.geometry.boundingBox;
      }
      if (!b) return;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        const w = new V(x, y, z).applyMatrix4(o.matrixWorld);
        if (w.y < -5) continue;
        const v = w.clone().project(st.camera);
        const sx = ((v.x + 1) / 2) * innerWidth;
        const sy = ((1 - v.y) / 2) * innerHeight;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      }
    });
    return x0 < Infinity ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  });

export const croise = (a: Boite, b: Boite) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Les textes choisis : la boite de leurs glyphes (un titre occupe toute la
 *  largeur de sa colonne, ses mots non) ; pour un lien, sa boite. */
export const textesDe = (page: Page, selecteur: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll<HTMLElement>(sel)].map((e) => {
        let r: { left: number; top: number; right: number; bottom: number } = e.getBoundingClientRect();
        if (e.tagName !== "A") {
          const plage = document.createRange();
          plage.selectNodeContents(e);
          const rs = [...plage.getClientRects()].filter((q) => q.width > 0 && q.height > 0);
          if (rs.length) r = { left: Math.min(...rs.map((q) => q.left)), top: Math.min(...rs.map((q) => q.top)), right: Math.max(...rs.map((q) => q.right)), bottom: Math.max(...rs.map((q) => q.bottom)) };
        }
        return { nom: (e.textContent ?? "").trim().slice(0, 24), x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top, couleur: getComputedStyle(e).color };
      }),
    selecteur,
  );

/**
 * Le contraste de chaque texte sur ce qui passe derriere lui : on masque les
 * textes (`masque`, une regle CSS), la capture lit la scene et les voiles, et
 * l'on garde le 5e centile des points.
 */
export async function contrastesSurLaScene(page: Page, textes: Texte[], masque: string) {
  await page.addStyleTag({ content: masque });
  await page.waitForTimeout(300);
  const out: { nom: string; p5: number; fondMedian: number }[] = [];
  for (const t of textes) {
    const clip = { x: Math.max(0, t.x), y: Math.max(0, t.y), width: Math.max(1, t.w), height: Math.max(1, t.h) };
    const png = await page.screenshot({ clip });
    const fonds = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c2 = cv.getContext("2d")!;
      c2.drawImage(img, 0, 0);
      const { data } = c2.getImageData(0, 0, cv.width, cv.height);
      const pts: [number, number, number][] = [];
      for (let i = 0; i < data.length; i += 4 * 3) pts.push([data[i], data[i + 1], data[i + 2]]);
      return pts;
    }, png.toString("base64"));
    const encre = parseCouleurCss(t.couleur);
    const ratios = fonds.map((f) => ratioDeContraste(composer(encre, f), f)).sort((a, b) => a - b);
    out.push({ nom: t.nom, p5: ratios[Math.floor(ratios.length * 0.05)], fondMedian: luminanceRelative(fonds[Math.floor(fonds.length / 2)]) });
  }
  return out;
}
