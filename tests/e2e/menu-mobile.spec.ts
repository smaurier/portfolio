import { test, expect, devices } from "@playwright/test";

/**
 * LE MENU OUVERT NE PARTAGE PAS L'ECRAN (08/12, panel de visiteurs).
 *
 * Quatre visiteurs sur quatre l'ont releve sur Pixel 7 : la colonne d'outils
 * et la boussole restent affichees par-dessus le menu ouvert. Le panneau est
 * un dialogue modal (aria-modal) a z 150, la boussole est a z 9200 : elle et
 * la colonne passent devant, et brouillent le seul ecran que tous jugeaient
 * clair.
 *
 * Oracle : menu ouvert, aucun controle de scene n'est visible.
 */
test.use({ ...devices["Pixel 7"] });

test("menu ouvert : ni la colonne d'outils ni la boussole ne restent par-dessus", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    // Clic BORNE (11/12) : le voile est une choregraphie qui finit seule, la
    // porte ne fait que la sauter (porte-entree.tsx). Vue a un tour, elle peut
    // etre partie au clic ; sans delai, Playwright l'attendait jusqu'a la fin
    // du test (150 s), et le catch avalait l'erreur.
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  const visiblesAvant = await page.evaluate(() => [...document.querySelectorAll("[data-scene-controls]")].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length);
  expect(visiblesAvant, "en haut de l'accueil, les controles sont la (sinon le test ne prouve rien)").toBeGreaterThan(0);

  await page.locator(".mobileMenuButton").click();
  await page.locator("#mobile-menu-panel").waitFor({ state: "visible" });
  await page.waitForTimeout(800);
  const restent = await page.evaluate(() =>
    [...document.querySelectorAll("[data-scene-controls]")]
      .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map((e) => e.getAttribute("aria-label") || e.className),
  );
  expect(restent, "controles encore visibles menu ouvert").toEqual([]);
});

/**
 * LE CODEX DANS LE MENU (28/12, issue #274). Au telephone, le pied de page
 * est a cinq mille pixels : le petit manuel du site n'avait pas d'autre
 * chemin. Vu rouge sur la prod le 28/12.
 */
test("menu ouvert : le Codex y est", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.locator(".mobileMenuButton").click();
  const menu = page.locator("#mobile-menu-panel");
  await menu.waitFor({ state: "visible" });
  await expect(menu.getByRole("link", { name: "Codex" })).toHaveAttribute("href", "/fr/codex");
});
