import { test, expect, devices } from "@playwright/test";

/**
 * L'INTERRUPTEUR DES RACCOURCIS A UNE LETTRE, LA OU ON LE CHERCHE (28/12,
 * issue #269, WCAG 2.1.4 / RGAA 12.10). Il n'existait que sur la page de
 * declaration d'accessibilite : conforme, mais introuvable depuis une page
 * de direction. Il est maintenant dans le tiroir des Outils, sur toutes les
 * pages, et c'est le meme reglage. Vu rouge sur la prod le 28/12.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

test("le tiroir des Outils coupe et rend les raccourcis a une lettre", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr/services?shaders-prod&veille=off");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.getByRole("button", { name: "Outils" }).click();
  const ligne = page.getByRole("button", { name: "Raccourcis à une lettre" });
  await expect(ligne).toHaveAttribute("aria-pressed", "true");
  await ligne.click();
  await expect(ligne).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => localStorage.getItem("nahual-shortcuts-enabled"))).toBe("0");
  await ligne.click();
  await expect(ligne).toHaveAttribute("aria-pressed", "true");
});
