import { test, expect, devices } from "@playwright/test";

/**
 * LA BRAISE DU FOYER S'ETEINT QUAND ON QUITTE LE CENTRE (21/12, temps 2).
 *
 * La lumiere ponctuelle de la braise est PERSISTANTE (`persistent-lights`,
 * 11/09) : montee sur toutes les pages, a intensite zero hors de sa
 * direction, pilotee par ses composants. Le foyer (`copal-braziers`) ne
 * l'ecrivait qu'au Centre, et seul Xolotl la remet a zero (Ouest, Nord) :
 * en allant du Centre a l'Est, elle restait figee a sa derniere valeur,
 * environ 18, un feu orange sous la glace (la « tache au pied du cerf » de
 * la planche `Downloads/nahual-temps2-2112`, prouvee en coupant la lumiere).
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "dark" });

test("Centre vers Services : plus aucune braise allumee a l'Est", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  type Scene = { traverse: (f: (o: { isPointLight?: boolean; intensity: number }) => void) => void };
  const braises = () =>
    page.evaluate(() => {
      const scene = (window as unknown as { __nahualR3f?: { scene: Scene } }).__nahualR3f!.scene;
      const v: number[] = [];
      scene.traverse((o) => { if (o.isPointLight) v.push(o.intensity); });
      return v;
    });
  // Les braseros prennent l'un apres l'autre apres l'arrivee (lib/foyer) : on attend que le foyer brule.
  await expect.poll(async () => Math.max(...(await braises())), { message: "au Centre, le foyer brule", timeout: 20_000 }).toBeGreaterThan(1);
  await page.evaluate(() => {
    [...document.querySelectorAll<HTMLAnchorElement>('a[data-cardinal-direction="dore"]')].find((a) => a.getAttribute("href"))!.click();
  });
  await page.waitForURL(/\/fr\/services/);
  // Le monde du Centre a le temps de partir et d'etre demonte (2,5 s).
  await page.waitForTimeout(6000);
  expect(Math.max(...(await braises())), "a l'Est, aucune braise ne brule").toBeLessThan(0.05);
});
