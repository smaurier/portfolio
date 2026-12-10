import { test, expect } from "@playwright/test";

/**
 * LA LIGNE DU SUD, LA NUIT (10/12, L3, choix de Sylvain : A).
 *
 * Le miroir suit le mode de l'utilisateur (07/12) : face sombre, la nuit
 * partout. En face sombre, le Sud montre une lune, et sa ligne disait « Tu
 * entres dans le midi ». Le texte et l'image se contredisaient. La nuit a sa
 * ligne ; le jour garde la sienne. La lune du Sud est celle de Coatepec.
 */
const NUIT = "Tu entres dans le Sud quand la lune y veille. Ici, ce qui brûle laisse une trace.";
const JOUR = "Tu entres dans le midi. Ici, ce qui brûle laisse une trace.";

for (const [face, attendue, absente] of [
  ["dark", NUIT, JOUR],
  ["light", JOUR, NUIT],
] as const) {
  test(`Projets, face ${face} : la ligne de tete dit l'heure de l'image`, async ({ browser }) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: face });
    const page = await ctx.newPage();
    await page.goto("/fr/projets?shaders-prod&veille=off");
    const tete = page.locator("[data-seuil-tete]");
    await expect(tete).toBeVisible({ timeout: 90_000 });
    await expect(tete).toHaveText(attendue, { useInnerText: true });
    expect(await tete.innerText(), "l'autre ligne ne se lit pas, ne s'entend pas").not.toContain(absente.slice(0, 22));
    await ctx.close();
  });
}

test("le voyage vers le Sud, face sombre : l'annonce dit la nuit", async ({ browser }) => {
  test.setTimeout(150_000);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1000);
  await page.locator("header nav").getByRole("link", { name: "Projets", exact: true }).click();
  await expect(page.locator(".seuilVoyage")).toHaveText(NUIT, { timeout: 10_000 });
  await ctx.close();
});
