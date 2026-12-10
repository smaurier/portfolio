import { test, expect, devices } from "@playwright/test";

/**
 * « LIEN COPIE » S'ENTEND (09/12, AU5, RGAA 7.5).
 *
 * Le message de confirmation portait bien `role="status"`, mais l'element
 * naissait EN MEME TEMPS que son texte. NVDA et VoiceOver n'annoncent que
 * les changements d'une region live deja presente dans la page : une region
 * qui apparait avec son contenu est le plus souvent muette. Le texte se
 * voyait, il ne s'entendait pas.
 *
 * Oracle : la region qui recoit « Lien copie » existait AVANT le clic.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;
test.use({ ...BUREAU, viewport: { width: 1280, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });

test("copier le lien : le message arrive dans une region live deja presente", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);

  // Les regions live presentes avant le geste.
  await page.evaluate(() => {
    for (const r of document.querySelectorAll('[role="status"], [aria-live="polite"], [aria-live="assertive"]')) r.setAttribute("data-avant-le-clic", "");
  });

  await page.getByRole("button", { name: "Outils" }).click();
  await page.getByRole("button", { name: "Copier le lien de cet instant" }).click();

  await expect(page.locator('[role="status"]').filter({ hasText: "Lien copié" }), "le message est la").toHaveCount(1);
  await expect(page.locator('[role="status"][data-avant-le-clic]').filter({ hasText: "Lien copié" }), "dans une region qui existait avant le clic").toHaveCount(1);
  // Le presse-papiers a bien recu le lien de cet instant.
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("/fr");
});
