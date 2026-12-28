import { test, expect, devices } from "@playwright/test";

/**
 * LA PLANCHE SUIT LE DEFILEMENT COMME UN REGARD (28/12 au soir, Sylvain sur
 * la prod : « je trouve que les enchainements sont trop rapides sur la
 * surface vectorielle »). Au bureau, toute l'histoire de l'accueil tient en
 * 19 crans de molette ; au IV, la vue fait le tour de la croisee par six
 * cles espacees d'un cran chacune, et chaque cle deplace le cadre d'un tiers
 * a une moitie de sa largeur. La planche obeissait au defilement sans
 * delai : un cran, un saut. Desormais elle le suit avec de l'inertie
 * (lib/amatl/suivi) : apres un cran, elle glisse encore.
 *
 * Mesure : la boite de vue de la planche juste avant un cran, 150 ms apres,
 * puis une fois posee. Vu rouge sur la prod le 28/12 au soir.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } });

async function boite(page: import("@playwright/test").Page): Promise<[number, number]> {
  return page.evaluate(() => {
    const vb = document.querySelector("[data-planche] svg")?.getAttribute("viewBox") ?? "0 0 0 0";
    const [x, y] = vb.split(/\s+/).map(Number);
    return [x, y] as [number, number];
  });
}

test("au IV, apres un cran de molette, la planche glisse encore au lieu de sauter", async ({ browser }) => {
  test.setTimeout(150_000);
  const ctx = await browser.newContext({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  const page = await ctx.newPage();
  await page.goto("/fr?veille=off");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await expect(page.locator("[data-planche] svg")).toBeAttached({ timeout: 30_000 });
  await page.mouse.move(720, 450);
  // Jusqu'au tour de la croisee (le IV commence a 0,68 de l'arc).
  for (let i = 0; i < 40; i++) {
    const p = await page.evaluate(() => (window as unknown as { __nahualArc?: { progress: { current: number } } }).__nahualArc?.progress.current ?? 0);
    if (p >= 0.73) break;
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(3000);
  const avant = await boite(page);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(150);
  const tot = await boite(page);
  await page.waitForTimeout(3000);
  const pose = await boite(page);
  const total = Math.hypot(pose[0] - avant[0], pose[1] - avant[1]);
  const deja = Math.hypot(tot[0] - avant[0], tot[1] - avant[1]);
  expect(total, "le cran deplace la vue").toBeGreaterThan(20);
  expect(deja / total, `a 150 ms, ${(100 * deja / total).toFixed(0)} % du chemin est deja fait`).toBeLessThanOrEqual(0.35);
  await ctx.close();
});
