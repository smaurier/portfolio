import { test, expect, devices } from "@playwright/test";

/**
 * UN SEUL GESTE AVANT LE MONDE (28/12, issue #279). A la premiere visite, les
 * deux portes du son tiennent lieu de porte ; mais une fois l'une choisie,
 * l'attribut qui cachait « Entrer » etait retire, et le bouton revenait
 * quelques secondes avant l'arrivee, comme un second geste a faire. Vu rouge
 * sur la prod le 28/12.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

test("apres le choix d'une porte du son, « Entrer » ne revient pas", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/fr");
  const silence = page.getByRole("button", { name: /^Entrer en silence$/ });
  await expect(silence).toBeVisible({ timeout: 60_000 });
  await silence.click();
  const entrer = page.getByRole("button", { name: /^Entrer$/ });
  // Jusqu'a l'arrivee du monde, le bouton ne doit jamais se montrer.
  for (let i = 0; i < 60; i++) {
    if ((await page.evaluate(() => document.documentElement.dataset.loaded)) === "true") break;
    expect(await entrer.isVisible().catch(() => false), `« Entrer » visible ${i * 200} ms apres le choix`).toBe(false);
    await page.waitForTimeout(200);
  }
});
