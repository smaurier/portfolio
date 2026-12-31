import { devices, expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LE CERF CALE (31/12/2026, lib/trait/calage). Au passage de la scene a la
 * planche par le trait, le trait se pose ou etait le cerf 3D, puis l'encre le
 * boit et decouvre la planche. Le cerf de la planche, 2,2 fois plus grand et
 * ailleurs, sautait. Il doit apparaitre a la place du cerf 3D (ses pieds, sa
 * hauteur), puis aller a la sienne, sans rester transforme.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _d;
void _p;

/**
 * La silhouette du cerf 3D a l'ecran : chacun de ses sommets, os compris,
 * projete (la boite projetee de `cerf-et-texte` deborde la silhouette d'un
 * cerf vu de face, et laissait passer un cerf deux fois trop grand). Le
 * double du monde d'en bas n'est pas compte.
 */
const silhouetteDuCerf = (page: Page) =>
  page.evaluate(() => {
    type V3 = { y: number; clone: () => V3; project: (c: unknown) => { x: number; y: number }; applyMatrix4: (m: unknown) => V3 };
    type Obj = {
      name?: string;
      isMesh?: boolean;
      visible: boolean;
      parent: Obj | null;
      matrixWorld: unknown;
      position: { constructor: new () => V3 };
      geometry?: { attributes: { position?: { count: number } } };
      getVertexPosition?: (i: number, v: V3) => V3;
      traverse: (f: (o: Obj) => void) => void;
    };
    const st = (window as unknown as { __nahualR3f?: { scene: Obj; camera: unknown } }).__nahualR3f;
    if (!st) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    st.scene.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.getVertexPosition) return;
      let cerf = false;
      for (let p: Obj | null = o; p; p = p.parent) if (/^stag/i.test(p.name ?? "")) cerf = true;
      const n = o.geometry?.attributes.position?.count ?? 0;
      if (!cerf || !n) return;
      const V = o.position.constructor;
      for (let i = 0; i < n; i += 3) {
        const w = o.getVertexPosition(i, new V()).applyMatrix4(o.matrixWorld);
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

const crans = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio");

const BUREAU_1440 = { ...BUREAU, viewport: { width: 1440, height: 900 } };
// L'accueil (le cerf 3D nous fait face) ; le Nord en gros plan, ou des fleurs
// cachent ses pattes : c'est le cerf entier qu'on cale, pas sa part visible.
const CAS = [
  ["accueil, bureau", BUREAU_1440, "/fr?shaders-prod"],
  ["accueil, telephone", PIXEL_7, "/fr?shaders-prod"],
  ["Nord a 0,3, bureau", BUREAU_1440, "/fr/memoire?shaders-prod&t=0.3&v=2"],
] as const;

for (const [nom, appareil, chemin] of CAS) {
  for (const face of ["light", "dark"] as const) {
    test(`${nom}, face ${face === "light" ? "claire" : "obscure"} : le cerf de la planche nait a la place du cerf 3D`, async ({ browser }) => {
      test.setTimeout(240_000);
      const ctx = await browser.newContext({ ...appareil, colorScheme: face });
      await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
      const page = await ctx.newPage();
      await page.goto(chemin);
      await passerLeVoile(page);
      await page.waitForFunction(() => document.documentElement.dataset.foyer === "done", null, { timeout: 120_000 });
      await page.waitForTimeout(2500);
      const cerf3d = await silhouetteDuCerf(page);
      expect(cerf3d, "le cerf 3D est dans l'image").not.toBeNull();

      // Le cerf de la planche, la premiere fois que l'encre boit : la boite de son encre.
      const suivi = page.evaluate(async () => {
        const debut = performance.now();
        while (performance.now() - debut < 15000) {
          const p = document.querySelector<HTMLElement>('[data-bascule="traits"]');
          if (p?.dataset.phase === "encre") {
            const u = document.querySelector<SVGGraphicsElement>("[data-amatl] #am-cerf .encre-g use[visibility='visible']");
            const r = u?.getBoundingClientRect();
            return { trait: p.dataset.trait ?? "", boite: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null };
          }
          await new Promise((r) => requestAnimationFrame(r));
        }
        return null;
      });
      await crans(page).nth(1).click();
      const vu = await suivi;
      expect(vu, "le passage a bu son trait").not.toBeNull();
      expect(vu!.trait, "le trait du pinceau a ete tire de la scene").toBe("pret");
      const p = vu!.boite!;
      const c = cerf3d!;
      const dit = `cerf 3D ${JSON.stringify(c)}, cerf de la planche ${JSON.stringify(p)}`;
      // Deux dessins du meme cerf, pas deux cerfs : un dixieme d'ecart.
      expect(p.h / c.h, `meme hauteur : ${dit}`).toBeGreaterThan(0.85);
      expect(p.h / c.h, `meme hauteur : ${dit}`).toBeLessThan(1.15);
      expect(Math.abs(p.x + p.w / 2 - (c.x + c.w / 2)), `memes pieds, en x : ${dit}`).toBeLessThan(0.15 * c.h);
      expect(Math.abs(p.y + p.h - (c.y + c.h)), `memes pieds, en y : ${dit}`).toBeLessThan(0.15 * c.h);

      // Puis il va a sa place, et n'y reste pas transforme.
      await expect(page.locator('[data-bascule="traits"]')).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("[data-amatl] #am-cerf")).not.toHaveAttribute("transform", /./, { timeout: 5_000 });
      await ctx.close();
    });
  }
}
