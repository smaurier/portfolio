import { test, expect, devices } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LA DERNIERE ACTION GAGNE PENDANT UN VOYAGE (23/12, issue #250, ROB-03 et
 * ROB-04). Changer de langue ou revenir en arriere pendant un voyage
 * cardinal : a la fin de sa sortie, le voyage poussait quand meme son
 * adresse, et ecrasait le choix du visiteur (on repartait sur /fr/services
 * apres avoir choisi l'anglais, ou sur /fr/projets apres un retour).
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

test("changer de langue pendant un voyage garde la langue choisie", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.waitForTimeout(1500);
  await page.locator("header nav").first().getByRole("link", { name: "Services", exact: true }).click();
  await page.waitForTimeout(250);
  await page.locator('.langSwitcher a[hreflang="en"]').first().click();
  await page.waitForTimeout(8000);
  expect(new URL(page.url()).pathname, "la langue choisie l'emporte").toMatch(/^\/en(\/|$)/);
});

test("revenir en arriere pendant un voyage reste sur l'entree visee", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.waitForTimeout(1500);
  const nav = page.locator("header nav").first();
  await nav.getByRole("link", { name: "Services", exact: true }).click();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe("/fr/services");
  await page.waitForTimeout(3500);
  await nav.getByRole("link", { name: "Projets", exact: true }).click();
  await page.waitForTimeout(200);
  await page.goBack();
  await page.waitForTimeout(8000);
  expect(new URL(page.url()).pathname, "le retour l'emporte sur le voyage").toBe("/fr");
});
