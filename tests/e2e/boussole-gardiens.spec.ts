import { test, expect } from "@playwright/test";

/**
 * LES GARDIENS DE LA BOUSSOLE SONT CEUX DU CODEX (10/12, S12, reco appliquee).
 *
 * La boussole nommait les Cihuateteo gardiennes de l'Ouest quand le Codex du
 * site dit « Ouest · Ehecatl ». Les sources du site (ouest-sources.md :
 * Fejervary-Mayer, Sahagun) associent l'Ouest a Quetzalcoatl, dont Ehecatl
 * est le vent. La boussole suit le Codex ; les Cihuateteo restent dans la
 * page (la scene, l'annonce du voyage, la cloture).
 */
const GARDIENS = [
  ["Nord · Mémoire", "Mictlampa", "Mictlantecuhtli"],
  ["Est · Services", "Tlahuizcalpan", "Tonatiuh"],
  ["Sud · Projets", "Huitztlampa", "Huitzilopochtli"],
  ["Ouest · Contact", "Cihuatlampa", "Ehecatl"],
] as const;

test("chaque point de la boussole porte le gardien que lui donne le Codex", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  // L'info-bulle de chaque point (au survol et au focus) : nom, region, gardien.
  const noms = await page.locator("[data-boussole] button").evaluateAll((els) => els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
  for (const [point, region, gardien] of GARDIENS) {
    expect(noms.some((n) => n.includes(point) && n.includes(region) && n.includes(gardien)), `${point} · ${region} · ${gardien} (noms lus : ${noms.join(" | ")})`).toBe(true);
  }
  expect(noms.some((n) => n.includes("Ouest") && n.includes("Cihuateteo")), "plus de Cihuateteo comme gardiennes dans la boussole").toBe(false);
});
