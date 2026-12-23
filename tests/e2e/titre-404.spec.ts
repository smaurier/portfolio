import { test, expect, devices } from "@playwright/test";

/**
 * LA 404 A SON TITRE (23/12, issue #249, ROB-07, TXT-17, RGAA 8.6). Une
 * adresse qui ne mene nulle part gardait le titre de l'accueil : un onglet
 * ou un lecteur d'ecran ne pouvait pas la distinguer. Le titre est celui que
 * voit le visiteur (la 404 n'est pas indexee : noindex).
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

for (const route of ["/fr/introuvable-xyz", "/en/nope", "/fr/projets/inconnu"]) {
  test(`${route} : titre de 404`, async ({ page }) => {
    const reponse = await page.goto(`${route}?veille=off`);
    expect(reponse?.status()).toBe(404);
    await expect(page).toHaveTitle("404 · Nahual", { timeout: 15_000 });
  });
}
