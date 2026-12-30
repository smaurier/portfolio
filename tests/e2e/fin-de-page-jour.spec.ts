import { devices, expect, test, type Page } from "@playwright/test";
import { composer, parseCouleurCss, ratioDeContraste } from "../../src/lib/contraste-wcag";

/**
 * LA FIN DES PAGES EN FACE JOUR, SANS ARTEFACT (29/12, #284 DA-17).
 * L'audit : « Sud 100 % face jour : barre turquoise en bas a droite ; Ouest
 * 100 % face jour : un filet vert peu net sous le titre ».
 *
 * - La barre turquoise etait le signe de l'annee (les pierres du Sud),
 *   rogne au coin : au bureau la camera finit le Sud de biais, et 17 a 35 %
 *   du signe restaient dans le cadre. Oracle : a 100 %, les pierres sont
 *   dans le cadre ou hors du cadre, jamais rognees ; au debut de la page,
 *   elles sont entieres.
 * - Le filet est le trait d'accent sous le titre de cloture : le vert
 *   complementaire de l'Ouest (#4ade80), concu pour la nuit, a 1 px sur le
 *   papier. Oracle : en face jour, le trait fait au moins 2 px et tient 3:1
 *   sur le papier de la face (WCAG 1.4.11, la mesure d'un trait qu'on doit
 *   voir). La scene derriere est une herbe striee : le papier est la
 *   matiere de reference, comme pour le titre qu'un halo de papier porte.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function arriver(page: Page, chemin: string) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
}

async function jusquAuBout(page: Page) {
  for (let k = 1; k <= 16; k++) {
    await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), k / 16);
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(3500);
}

/** La part des pierres de l'annee dans le cadre (au-dessus du pied de
 *  page), comptee sur leurs sommets : la boite englobante projetee deborde
 *  de la pierre et la croirait dans le coin quand elle en est sortie. */
const partDesPierres = (page: Page) =>
  page.evaluate(() => {
    type V3 = { applyMatrix4: (m: unknown) => V3; project: (c: unknown) => V3; x: number; y: number; z: number };
    type Obj = { isMesh?: boolean; matrixWorld: unknown; geometry?: { attributes: { position: { count: number; getX: (i: number) => number; getY: (i: number) => number; getZ: (i: number) => number } } }; traverse: (f: (o: Obj) => void) => void; getObjectByName: (n: string) => Obj | undefined };
    const st = (window as unknown as { __nahualR3f?: { scene: Obj; camera: { position: { constructor: new (x: number, y: number, z: number) => V3 } } } }).__nahualR3f;
    const pierres = st?.scene.getObjectByName("pierres-de-l-annee");
    if (!st || !pierres) return null;
    const V = st.camera.position.constructor;
    const bas = Math.min(innerHeight, document.querySelector(".siteFooter")?.getBoundingClientRect().top ?? innerHeight);
    let total = 0;
    let dedans = 0;
    pierres.traverse((o) => {
      const pos = o.isMesh ? o.geometry?.attributes.position : undefined;
      if (!pos) return;
      for (let i = 0; i < pos.count; i++) {
        const s = new V(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(o.matrixWorld).project(st.camera);
        const sx = ((s.x + 1) / 2) * innerWidth, sy = ((1 - s.y) / 2) * innerHeight;
        total++;
        if (s.z < 1 && sx >= 0 && sx <= innerWidth && sy >= 0 && sy <= bas) dedans++;
      }
    });
    return total ? dedans / total : null;
  });

for (const [nom, appareil] of [
  ["1280 x 720", { ...BUREAU, viewport: { width: 1280, height: 720 } }],
  ["1440 x 900", { ...BUREAU, viewport: { width: 1440, height: 900 } }],
  ["1920 x 1080", { ...BUREAU, viewport: { width: 1920, height: 1080 } }],
  ["telephone", PIXEL_7],
] as const) {
  test.describe(`Sud, ${nom}, face jour`, () => {
    test.use({ ...appareil, colorScheme: "light" });
    test("le signe de l'annee est entier au debut, et jamais rogne a la fin", async ({ page }) => {
      test.setTimeout(150_000);
      await arriver(page, "/fr/projets");
      const debut = await partDesPierres(page);
      expect(debut, "les pierres de l'annee sont dans la scene").not.toBeNull();
      expect(debut!, "au debut de la page, le signe est entier").toBeGreaterThan(0.95);
      await jusquAuBout(page);
      const fin = (await partDesPierres(page))!;
      expect(fin < 0.05 || fin > 0.95, `a 100 %, ${Math.round(fin * 100)} % du signe dans le cadre : rogne au bord`).toBe(true);
    });
  });
}

test.describe("le trait sous le titre de cloture, face jour", () => {
  test.use({ ...BUREAU, viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  for (const [direction, chemin] of [
    ["Est", "/fr/services"],
    ["Sud", "/fr/projets"],
    ["Ouest", "/fr/contact"],
    ["Nord", "/fr/memoire"],
  ] as const) {
    test(`${direction} : le trait se voit sur le papier (3:1)`, async ({ page }) => {
      test.setTimeout(150_000);
      await arriver(page, chemin);
      await jusquAuBout(page);
      const trait = page.locator('[data-cloture] h2 + [class*="underline"]').first();
      await expect(trait).toBeVisible();
      const t = await trait.evaluate((e) => {
        const r = e.getBoundingClientRect();
        // color-mix rend `color(srgb ...)` : la toile le ramene en rgba.
        const cv = document.createElement("canvas");
        cv.width = cv.height = 1;
        const c2 = cv.getContext("2d")!;
        c2.fillStyle = getComputedStyle(e).backgroundColor;
        c2.fillRect(0, 0, 1, 1);
        const [cr, cg, cb, ca] = c2.getImageData(0, 0, 1, 1).data;
        return { x: r.left, y: r.top, w: r.width, h: r.height, couleur: `rgba(${cr}, ${cg}, ${cb}, ${(ca / 255).toFixed(3)})` };
      });
      // Le jour, la matiere est le papier (--panel-rgb de la face claire) :
      // un trait d'encre s'y lit, un accent de nuit s'y dissout.
      const papier = await page.evaluate(() => `rgb(${getComputedStyle(document.documentElement).getPropertyValue("--panel-rgb")})`);
      const fond = parseCouleurCss(papier);
      const encre = parseCouleurCss(t.couleur);
      const median = ratioDeContraste(composer(encre, [fond[0], fond[1], fond[2]]), [fond[0], fond[1], fond[2]]);
      expect(median, `le trait de ${direction} (${t.couleur}) sur le papier`).toBeGreaterThanOrEqual(3);
      expect(t.h, `le trait de ${direction} fait au moins 2 px (net, pas un filet)`).toBeGreaterThanOrEqual(2);
    });
  }
});
