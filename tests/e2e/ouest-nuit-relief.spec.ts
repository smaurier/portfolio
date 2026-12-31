import { devices, expect, test, type Page } from "@playwright/test";

/**
 * L'OUEST DE NUIT (30/12/2026, #284 DA-19). Constat d'audit : “Ouest en
 * nuit : montagnes grises sans relief a l'arrivee”. Les montagnes, au-dela
 * de 26 u, prenaient la couleur pleine du brouillard (8 a 26 u, le plus
 * epais du site apres le Nord) : il n'en restait que la silhouette. La nuit,
 * le brouillard de l'Ouest s'ouvre jusqu'a 38 u et leurs facettes
 * reviennent ; le jour garde son air. Le relief se juge sur la planche ;
 * ici, la portee reellement posee sur la scene.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;

async function porteeALouest(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/contact?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(2500);
  return page.evaluate(() => (window as unknown as { __nahualR3f: { scene: { fog: { far: number } } } }).__nahualR3f.scene.fog.far);
}

test.describe("la nuit", () => {
  test.use({ ...BUREAU, viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
  test("a l'Ouest, le brouillard s'ouvre sur le relief des montagnes", async ({ page }) => {
    test.setTimeout(150_000);
    expect(await porteeALouest(page)).toBeGreaterThanOrEqual(36);
  });
});

test.describe("le jour", () => {
  test.use({ ...BUREAU, viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  test("l'Ouest garde son air", async ({ page }) => {
    test.setTimeout(150_000);
    expect(await porteeALouest(page)).toBeLessThan(30);
  });
});
