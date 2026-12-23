import { test, expect, devices } from "@playwright/test";

/**
 * LES POINTS DE LA BOUSSOLE FONT 24 PX (23/12, issue #260, TEL-04 et
 * A11Y-04, WCAG 2.5.8). La rose tenait dans 72 px (64 au telephone) moins
 * 8 px de marge : ses cinq points etaient des cibles de 18 px (15 au
 * telephone), collees, et un tap au centre tombait sur l'Accueil.
 */
const { defaultBrowserType: _a, ...bureau } = devices["Desktop Chrome"];
const { defaultBrowserType: _b, ...pixel } = devices["Pixel 7"];

for (const [nom, appareil] of [["bureau", { ...bureau, viewport: { width: 1440, height: 900 } }], ["telephone", pixel]] as const) {
  test.describe(nom, () => {
    test.use(appareil);
    test(`${nom} : chaque point de la boussole fait au moins 24 x 24 px`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto("/fr/services?veille=off");
      await page.locator("button[data-compass-direction]").first().waitFor({ state: "attached", timeout: 30_000 });
      const tailles = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("button[data-compass-direction]")].map((b) => ({
          direction: b.dataset.compassDirection,
          largeur: Math.round(b.offsetWidth * 10) / 10,
          hauteur: Math.round(b.offsetHeight * 10) / 10,
        })),
      );
      expect(tailles.length).toBe(5);
      for (const t of tailles) {
        expect.soft(Math.min(t.largeur, t.hauteur), `point ${t.direction} (${t.largeur} x ${t.hauteur})`).toBeGreaterThanOrEqual(24);
      }
    });
  });
}
