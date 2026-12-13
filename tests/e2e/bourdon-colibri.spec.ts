import { expect, test } from "@playwright/test";

/**
 * LE COLIBRI BOURDONNE QUAND IL VIENT (13/12, DA-1, lib/bourdon-colibri).
 * Le quatrieme levier du brainstorm du 21/09, apres le passage du 10/10 :
 * le son, coupe par defaut. Au Sud, son allume par son bouton (le geste cree
 * le contexte audio), le niveau du bourdon est nul tant que les oiseaux
 * vivent dans leur boite (8 u et plus), puis monte quand le colibri du
 * passage vient en stationnaire devant l'objectif. Le passage lui-meme est
 * verifie (`__huitzilinPassage`), sinon le test passerait a vide.
 */
test.use({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });

test("au Sud, le colibri du passage se fait entendre en venant", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr/projets?veille=off");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
  await page.getByRole("region", { name: "Son" }).getByRole("button", { name: "Activer le son" }).click();
  const releve: { niveau: number; etat: string }[] = [];
  for (let i = 0; i < 140; i++) {
    releve.push(
      await page.evaluate(() => {
        const w = window as unknown as { __nahualBourdon?: { niveau: number }; __huitzilinPassage?: string };
        return { niveau: w.__nahualBourdon?.niveau ?? 0, etat: w.__huitzilinPassage ?? "" };
      }),
    );
    await page.waitForTimeout(100);
  }
  const vuStationnaire = releve.some((r) => r.etat === "stationnaire" || r.etat === "chasse" || r.etat === "fini");
  expect(vuStationnaire, "le passage du colibri n'a pas eu lieu").toBe(true);
  const max = Math.max(...releve.map((r) => r.niveau));
  const debut = Math.min(...releve.slice(0, 5).map((r) => r.niveau));
  expect(debut, "avant le passage, les oiseaux sont trop loin pour s'entendre").toBeLessThan(0.1);
  expect(max, `niveau du bourdon le plus haut : ${max}`).toBeGreaterThan(0.5);
});
