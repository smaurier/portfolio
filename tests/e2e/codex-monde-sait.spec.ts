import { expect, test } from "@playwright/test";

/**
 * CE QUE LE MONDE SAIT, AU CODEX (13/12). Deux choses :
 * - les lignes restent des phrases : la liste du Codex est une colonne
 *   flexible (le nom en capitales, puis son texte), et chaque mot nahuatl
 *   d'une ligne du monde y passait seul sur sa ligne (« 1 / Tochtli /
 *   · Lapin. ») ;
 * - la phrase du jour (O4) y est reprise, en `lang="nah"`, avec sa source.
 */
test("les lignes du monde sont des phrases, et la phrase du jour y est avec sa source", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date(2026, 11, 15, 10, 0));
  await page.goto("/fr/codex?veille=off");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  const annee = page.locator("li", { hasText: "L'année mexica en cours est" });
  await expect(annee).toBeVisible();
  const { hauteur, interligne } = await annee.evaluate((li) => ({
    hauteur: li.getBoundingClientRect().height,
    interligne: parseFloat(getComputedStyle(li).lineHeight) || 24,
  }));
  expect(hauteur, "une phrase courte tient sur une ligne").toBeLessThan(interligne * 1.6);

  const jour = page.locator("li", { hasText: "La phrase du jour" });
  await expect(jour.locator('span[lang="nah"]', { hasText: "In tlilli, in tlapalli" })).toHaveCount(1);
  await expect(jour).toContainText("Códice Matritense");
});
