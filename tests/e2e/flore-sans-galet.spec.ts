import { test, expect } from "@playwright/test";

/**
 * LE GALET SORT DU DECOR (10/12, L7, reco appliquee ; planche
 * `Downloads/nahual-e1-e2/decisions/l7-vitrine.png`).
 *
 * L'audit du 07/12 : des modeles « cartoon » a cote du cerf et de la pierre.
 * Rendus isoles, le cactus Quaternius est un galet vert lisse, sans cotes ni
 * epines : c'est lui qui fait jouet. Son role (le petit rond en second plan)
 * passe a la biznaga, la meme plante, en vrai. Les deux nopals restent.
 */
test("l'accueil ne charge plus le galet, et la biznaga tient sa place", async ({ page }) => {
  test.setTimeout(150_000);
  const demandes: string[] = [];
  page.on("request", (r) => {
    const m = r.url().match(/\/models\/([^/?]+)\.glb/);
    if (m) demandes.push(m[1]);
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  expect(demandes, "le galet n'est plus demande").not.toContain("cactus-quaternius");
  expect(demandes, "la biznaga est la").toContain("cactus-barrel");
  expect(demandes, "les deux nopals restent").toEqual(expect.arrayContaining(["nopal-quaternius", "nopal-google"]));
});
