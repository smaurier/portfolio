import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/**
 * LA PHRASE DU JOUR (13/12, O4, lib/phrase-du-jour). La phrase du voile
 * etait tiree au sort a la construction : la meme pour tout le monde
 * jusqu'au deploiement suivant. Cinq jours de suite, le voile doit montrer
 * cinq phrases, celle que la lib donne pour chaque jour, et une seule.
 */
const PHRASES: { phrase: string }[] = JSON.parse(readFileSync("src/dictionaries/fr.json", "utf8")).lab.loadingPhrases;

test("cinq jours, cinq phrases du voile, une seule visible a la fois", async ({ page }) => {
  test.setTimeout(120_000);
  const vues: string[] = [];
  for (let j = 0; j < PHRASES.length; j++) {
    const jour = new Date(2026, 11, 13 + j, 10, 0);
    await page.clock.setFixedTime(jour);
    await page.goto("/fr?veille=off", { waitUntil: "domcontentloaded" });
    const visibles = page.locator('[data-foyer="smoke"] p[lang="nah"]:visible');
    await expect(visibles).toHaveCount(1);
    const attendu = PHRASES[Math.floor(Date.UTC(jour.getFullYear(), jour.getMonth(), jour.getDate()) / 864e5) % PHRASES.length].phrase;
    await expect(visibles.locator("span[aria-label]").first()).toHaveAttribute("aria-label", attendu);
    vues.push(attendu);
  }
  expect(new Set(vues).size).toBe(PHRASES.length);
});
