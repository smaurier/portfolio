import { test, expect } from "@playwright/test";

/**
 * LE REFLET DES EPITAPHES, UN SEUL MOT (28/12, issue #282). Sous chaque carte
 * de Memoire, la ligne de source retournee (11 px, tres bas contraste) se
 * lisait comme un bug de rendu. Le reflet reste, reduit au numeral nahuatl :
 * le miroir compte dans la langue des morts. Vu rouge sur la prod le 28/12.
 */
test("Memoire : le reflet ne garde que le numeral nahuatl", async ({ page }) => {
  await page.goto("/fr/memoire");
  const reflets = page.locator(".cardReflection");
  await expect(reflets.first()).toBeAttached({ timeout: 30_000 });
  const textes = await reflets.allTextContents();
  expect(textes.length).toBeGreaterThan(5);
  // Le numeral seul (« cē », « mahtlāctli oncē ») : plus le titre de la carte.
  for (const t of textes) expect(t, `reflet « ${t.trim()} »`).not.toContain("·");
});
