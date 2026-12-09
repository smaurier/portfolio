import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA BANDE POUSSE LES CONTROLES (09/12, trouve en tournant la video du
 * depliage de la boussole, E1 tranche 3).
 *
 * Les controles de scene sont fixes en bas de l'ecran (boussole a droite,
 * colonne d'outils a gauche) ; la bande finit la page. En bas, ils se
 * posaient dessus : la boussole cachait « Plan du site » sur telephone et
 * mordait la bande au bureau, la colonne cachait « Accessibilite » des
 * qu'on remontait un peu. La bande, en entrant, les pousse vers le haut de
 * ce qu'elle occupe.
 *
 * Oracle : en bas de la page, puis apres une petite remontee (la colonne
 * revient sur telephone), aucun bouton de controle visible ne recouvre la
 * bande. Sur l'accueil et sur une page echo, au telephone et au bureau.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

const recouvrements = (page: Page) =>
  page.evaluate(() => {
    const bande = document.querySelector("footer.siteFooter")!.getBoundingClientRect();
    const cibles = [...document.querySelectorAll<HTMLElement>("[data-scene-controls]")].flatMap((el) =>
      el.matches("button, a") ? [el] : [...el.querySelectorAll<HTMLElement>("button, a")],
    );
    return cibles
      .filter((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const h = Math.max(0, Math.min(r.bottom, bande.bottom) - Math.max(r.top, bande.top));
        const w = Math.max(0, Math.min(r.right, bande.right) - Math.max(r.left, bande.left));
        return { nom: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? el.tagName, aire: Math.round(h * w) };
      })
      .filter((c) => c.aire > 0);
  });

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1280, height: 800 } }]] as const) {
  for (const chemin of ["/fr", "/fr/projets"]) {
    test.describe(`${nom} ${chemin}`, () => {
      test.use({ ...appareil });

      test("en bas de la page, aucun controle ne recouvre la bande", async ({ page }) => {
        test.setTimeout(150_000);
        await page.goto(`${chemin}?shaders-prod`);
        await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
        await page.waitForTimeout(1500);
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
        await page.waitForTimeout(2500);
        expect(await recouvrements(page), "tout en bas").toEqual([]);
        const avant = await page.evaluate(() => scrollY);
        // Par le script : la molette ne fait pas defiler en emulation telephone.
        await page.evaluate(() => window.scrollBy({ top: -30, behavior: "instant" }));
        await page.waitForTimeout(1200);
        expect(avant - (await page.evaluate(() => scrollY)), "la page est bien remontee").toBeGreaterThanOrEqual(20);
        expect(await recouvrements(page), "apres une petite remontee").toEqual([]);
      });
    });
  }
}
