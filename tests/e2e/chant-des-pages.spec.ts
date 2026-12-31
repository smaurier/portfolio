import { devices, expect, test, type Page } from "@playwright/test";
import { croise, type Boite } from "./cerf-et-texte";

/**
 * LE CHANT DES PAGES, AU TELEPHONE (31/12/2026, #281). Constat : au
 * telephone, le chant de l'Est montait avec la page et couvrait le soleil
 * levant, tout entier vers 0,8 de l'arc ; le meme chant, dans le flux, passe
 * sur le cerf des quatre pages. Comme celui de l'accueil (TEL-08), il se pose
 * sous le cerf et se dit en deux temps. On le juge pendant sa tenue
 * (`data-phase="tenue"`), en defilant.
 *
 * Le cerf des pages est en gros plan : entre ses sabots et les commandes, il
 * reste environ 250 px, et le chant de l'Ouest a onze vers. La regle tenue :
 * le chant laisse voir la tete et le corps du cerf (les 70 % du haut de sa
 * silhouette) ; a l'Ouest, il couvre ses pattes.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

const PAGES = { est: "/fr/services", sud: "/fr/projets", ouest: "/fr/contact", nord: "/fr/memoire" } as const;

/** Defile la page par pas de 2 % et appelle `voir` a chaque instant ou le chant tient. */
async function pendantLaTenue(page: Page, voir: (f: number) => Promise<void>) {
  let vus = 0;
  for (let f = 0.5; f <= 1.0001; f += 0.02) {
    await page.evaluate((x) => window.scrollTo(0, x * (document.documentElement.scrollHeight - innerHeight)), f);
    await page.waitForTimeout(700);
    if ((await page.locator(".chantEcho .blocEnFlux").getAttribute("data-phase")) !== "tenue") continue;
    vus++;
    await voir(f);
  }
  expect(vus, "le chant a tenu").toBeGreaterThan(0);
}

/** La silhouette du cerf 3D : ses sommets projetes (la boite projetee deborde ses sabots). */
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
        x0 = Math.min(x0, ((v.x + 1) / 2) * innerWidth);
        x1 = Math.max(x1, ((v.x + 1) / 2) * innerWidth);
        y0 = Math.min(y0, ((1 - v.y) / 2) * innerHeight);
        y1 = Math.max(y1, ((1 - v.y) / 2) * innerHeight);
      }
    });
    return x0 < Infinity ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  });

const plaque = async (page: Page): Promise<Boite> => {
  const b = (await page.locator(".chantEcho figure.cantar").boundingBox())!;
  return { x: b.x, y: b.y, w: b.width, h: b.height };
};

for (const face of ["light", "dark"] as const) {
  test.describe(`telephone, face ${face === "light" ? "jour" : "nuit"}`, () => {
    test.use({ ...PIXEL_7, colorScheme: face });

    test("a l'Est, sur la planche, le chant ne couvre pas le soleil levant", async ({ page }) => {
      test.setTimeout(240_000);
      await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
      await page.goto("/fr/services?veille=off");
      await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
      await page.waitForTimeout(3000);
      await pendantLaTenue(page, async (f) => {
        const s = (await page.locator("[data-amatl] #am-soleil").boundingBox())!;
        const c = await plaque(page);
        expect(croise(c, { x: s.x, y: s.y, w: s.width, h: s.height }), `a ${f.toFixed(2)} : le chant ${JSON.stringify(c)} couvre le soleil ${JSON.stringify(s)}`).toBe(false);
      });
    });

    for (const [nom, chemin] of Object.entries(PAGES)) {
      test(`${nom}, dans la scene : le chant laisse voir la tete et le corps du cerf, et ses deux langues ne se superposent jamais`, async ({ page }) => {
        test.setTimeout(240_000);
        await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
        await page.goto(`${chemin}?shaders-prod&veille=off`);
        await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
        await page.waitForTimeout(2500);
        await pendantLaTenue(page, async (f) => {
          const cerf = await silhouetteDuCerf(page);
          const c = await plaque(page);
          if (cerf) {
            const teteEtCorps = { ...cerf, h: cerf.h * 0.7 };
            expect(croise(c, teteEtCorps), `a ${f.toFixed(2)} : le chant ${JSON.stringify(c)} couvre la tete ou le corps du cerf ${JSON.stringify(cerf)}`).toBe(false);
          }
          const [nah, trad] = await page.evaluate(() =>
            [".chantEcho .cantarNahuatl", ".chantEcho .cantar > blockquote:not(.cantarNahuatl)"].map((s) => Number(getComputedStyle(document.querySelector(s)!).opacity)),
          );
          expect(Math.min(nah, trad), `a ${f.toFixed(2)} : nahuatl ${nah}, traduction ${trad}`).toBeLessThan(0.05);
        });
        await expect(page.locator(".chantEcho figure.cantar blockquote")).toHaveCount(2);
      });
    }
  });
}

/**
 * SUR TABLETTE (31/12, meme jour). En portrait (768 x 1024), la colonne du
 * bureau tient presque tout l'ecran : le chant des pages prend la pose du
 * telephone. En paysage, la planche des pages glisse son sujet aux deux
 * tiers, comme la scene : le chant, dans la colonne, ne couvre plus ni le
 * soleil de l'Est ni le cerf de la planche.
 */
const teteEtCorps = (b: Boite) => ({ ...b, h: b.h * 0.7 });

for (const [l, h] of [[768, 1024], [1024, 768], [1180, 820]] as const) {
  test(`tablette ${l} x ${h}, a l'Est, sur la planche : ni le soleil ni le cerf sous le chant`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ ...BUREAU, viewport: { width: l, height: h }, colorScheme: "dark", hasTouch: true });
    await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
    const page = await ctx.newPage();
    await page.goto("/fr/services?veille=off");
    await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
    await page.waitForTimeout(3000);
    await pendantLaTenue(page, async (f) => {
      const c = await plaque(page);
      const s = (await page.locator("[data-amatl] #am-soleil").boundingBox())!;
      expect(croise(c, { x: s.x, y: s.y, w: s.width, h: s.height }), `a ${f.toFixed(2)} : le chant ${JSON.stringify(c)} couvre le soleil ${JSON.stringify(s)}`).toBe(false);
      const e = (await page.locator("[data-amatl] #am-cerf .encre-g use[visibility='visible']").boundingBox())!;
      const cerf = { x: e.x, y: e.y, w: e.width, h: e.height };
      expect(croise(c, teteEtCorps(cerf)), `a ${f.toFixed(2)} : le chant ${JSON.stringify(c)} couvre le cerf ${JSON.stringify(cerf)}`).toBe(false);
    });
    await ctx.close();
  });
}

for (const [nom, chemin] of Object.entries(PAGES)) {
  test(`tablette en portrait, ${nom}, dans la scene : le chant laisse voir la tete et le corps du cerf`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ ...BUREAU, viewport: { width: 768, height: 1024 }, colorScheme: "dark", hasTouch: true });
    await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
    const page = await ctx.newPage();
    await page.goto(`${chemin}?shaders-prod&veille=off`);
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
    await page.waitForTimeout(2500);
    await pendantLaTenue(page, async (f) => {
      const cerf = await silhouetteDuCerf(page);
      const c = await plaque(page);
      if (cerf) expect(croise(c, teteEtCorps(cerf)), `a ${f.toFixed(2)} : le chant ${JSON.stringify(c)} couvre la tete ou le corps du cerf ${JSON.stringify(cerf)}`).toBe(false);
    });
    await ctx.close();
  });
}

