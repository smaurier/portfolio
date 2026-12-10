import { test, expect } from "@playwright/test";

/**
 * CHAQUE SHADER COMPILE (10/12, trouve en faisant PH2).
 *
 * En production (et sous `?shaders-prod`), le site coupe la verification des
 * shaders (`checkShaderErrors = false`, persistent-scene) : elle coute a
 * chaque compilation. Le revers : un shader qui ne compile pas ne dit rien,
 * l'objet disparait, c'est tout. Le 10/12, un `emissive * vColor` (vColor est
 * un vec4 depuis three r152) a fait disparaitre toutes les cempasuchil du
 * Nord sans un message.
 *
 * Ici, sans `?shaders-prod`, three verifie chaque programme et ecrit
 * « Shader Error » en console au moindre echec. Les cinq pages, aucune.
 */
const PAGES = ["/fr", "/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire"];

for (const chemin of PAGES) {
  test(`${chemin} : chaque programme compile`, async ({ page }) => {
    test.setTimeout(180_000);
    const erreurs: string[] = [];
    page.on("console", (m) => {
      const t = m.text();
      if (/Shader Error|Program Info Log|ERROR: 0:/.test(t)) erreurs.push(t.slice(0, 300));
    });
    await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${chemin}?veille=off`);
    await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
    await page.waitForTimeout(4000);
    expect(erreurs, erreurs.join("\n")).toEqual([]);
  });
}
