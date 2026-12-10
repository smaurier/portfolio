import { test, expect, devices } from "@playwright/test";

/**
 * LE MOT « MENU » (10/12, E11, choix de Sylvain : A).
 *
 * Jean, au panel, ne savait pas ce que voulaient dire les trois barres. Sur
 * telephone, le mot est ecrit a cote ; au bureau, la navigation est deja en
 * clair et le bouton n'existe pas. Le nom accessible garde le mot visible
 * (WCAG 2.5.3) : on peut dire « menu » a une commande vocale.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

for (const [langue, mot] of [["fr", "Menu"], ["en", "Menu"], ["es", "Menú"]] as const) {
  test(`telephone, ${langue} : « ${mot} » ecrit a cote des trois barres, et dans le nom`, async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ ...PIXEL_7 });
    const page = await ctx.newPage();
    await page.goto(`/${langue}?shaders-prod&veille=off`);
    const bouton = page.locator("button.mobileMenuButton");
    await expect(bouton).toBeVisible({ timeout: 60_000 });
    await expect(bouton, "le mot se lit").toContainText(mot);
    const nom = (await bouton.getAttribute("aria-label")) ?? (await bouton.innerText());
    expect(nom.toLowerCase(), "le mot visible est dans le nom accessible").toContain(mot.toLowerCase());
    await ctx.close();
  });
}

test("ecran de 352 px : le mot tient, rien ne deborde", async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext({ ...PIXEL_7, viewport: { width: 352, height: 740 } });
  const page = await ctx.newPage();
  await page.goto("/es?shaders-prod&veille=off");
  const bouton = page.locator("button.mobileMenuButton");
  await expect(bouton).toContainText("Menú", { timeout: 60_000 });
  const boite = (await bouton.boundingBox())!;
  expect(boite.x + boite.width, "le bouton tient dans l'ecran").toBeLessThanOrEqual(352);
  expect(boite.height, "cible").toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth), "pas de defilement horizontal").toBeLessThanOrEqual(352);
  await ctx.close();
});
