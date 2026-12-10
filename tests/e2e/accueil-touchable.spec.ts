import { test, expect, devices, type Page } from "@playwright/test";

/**
 * L'ACCUEIL RESTE TOUCHABLE (09/12, regression de la mise en ligne du jour).
 *
 * Le calque des etincelles volantes (rose-chemins, `.volants`) couvre toute
 * la fenetre au-dessus de la page. Il vit dans la fente de cloture, dont la
 * regle `.closureSlot > *` rend les enfants touchables ; a priorite egale,
 * l'ordre des feuilles de style tranche, et il differe entre le serveur de
 * developpement et la construction de production. En ligne, le calque
 * captait donc le doigt : « Decouvrir mon travail » et les quatre liens de
 * la rose ne repondaient plus, sur telephone comme au bureau.
 *
 * Oracle : au centre de chaque lien, l'element touche est bien ce lien. A
 * rejouer contre une construction de production (E2E_BASE_URL), seule a
 * montrer cette famille de pannes.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;
const BUREAU_1440 = { ...BUREAU, viewport: { width: 1440, height: 900 } };

/** Pour chaque lien vise, ce que le doigt touche en son centre : "" si c'est bien lui. */
const quiRecoitLeDoigt = (page: Page, selecteur: string) =>
  page.evaluate((sel) => {
    return [...document.querySelectorAll<HTMLElement>(sel)].map((lien) => {
      const r = lien.getBoundingClientRect();
      const touche = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (touche && lien.contains(touche)) return "";
      return `${lien.textContent?.trim()} -> ${touche ? String(touche.className || touche.tagName).slice(0, 50) : "rien"}`;
    });
  }, selecteur);

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", BUREAU_1440]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("le doigt atteint l'appel de l'accueil, puis chaque lien de la rose", async ({ page }) => {
      test.setTimeout(180_000);
      await page.goto("/fr?shaders-prod");
      await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
      await page.waitForTimeout(1500);
      const appel = await quiRecoitLeDoigt(page, "main a[href$='/projets']:not(nav[data-rose] a)");
      expect(appel.length, "l'appel de l'accueil est la").toBeGreaterThan(0);
      expect(appel.filter(Boolean), "l'appel de l'accueil recoit le doigt").toEqual([]);

      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(2500);
      const rose = await quiRecoitLeDoigt(page, "nav[data-rose] a");
      expect(rose, "quatre chemins").toHaveLength(4);
      expect(rose.filter(Boolean), "chaque chemin de la rose recoit le doigt").toEqual([]);
    });
  });
}
