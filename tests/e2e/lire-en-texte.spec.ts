import { test, expect } from "@playwright/test";

/**
 * LIRE LE SITE EN TEXTE, DES LA DEUXIEME TABULATION (13/12, N5).
 *
 * Audit du 13/12 : la truelle, seule voie vers le texte, etait a la 31e
 * tabulation de l'accueil, apres le pied de page. Un second element
 * d'evitement suit « Aller au contenu principal » : il passe le site en
 * texte (le cran Texte de la truelle) et pose le focus au debut du contenu.
 */
test("la deuxieme tabulation offre de lire le site en texte, et y mene", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr?veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1000);
  // Repartir du haut du document, comme clavier.spec.
  await page.evaluate(() => (document.querySelector("a[href]") as HTMLElement | null)?.focus());
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Aller au contenu principal");
  await page.keyboard.press("Tab");
  const bouton = page.getByRole("button", { name: "Lire le site en texte" });
  await expect(bouton, "la deuxieme tabulation").toBeFocused();
  await expect(bouton, "il se montre au focus").toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("body"), "le site passe en texte").toHaveClass(/reading-mode/);
  await expect(page.getByRole("slider", { name: "Couche du site" }), "la truelle le dit").toHaveAttribute("aria-valuetext", "Le texte seul, le mode récit");
  await expect.poll(() => page.evaluate(() => document.activeElement?.id), { message: "le focus au debut du contenu" }).toBe("main");
  await expect(bouton, "en texte, il n'a plus rien a offrir").toBeHidden();
});
