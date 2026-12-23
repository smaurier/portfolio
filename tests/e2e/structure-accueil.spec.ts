import { test, expect, devices } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * LA STRUCTURE DE L'ACCUEIL (23/12, issue #267, A11Y-10 a 12). Les quatre
 * chapitres etaient des <strong> dans une liste, sans un seul h2 ; la truelle
 * et le chant en couche Texte vivaient hors de tout repere (axe, regle
 * « region ») ; et au premier affichage, le voile n'isolait pas la page : au
 * troisieme Tab, le focus tombait sur le lien d'evitement, derriere lui.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

test("l'accueil a un h2 par chapitre", async ({ page }) => {
  await page.goto("/fr?veille=off");
  expect(await page.locator("main h2").count()).toBeGreaterThanOrEqual(4);
});

for (const [nom, couche] of [["scene", null], ["texte", "parole"]] as const) {
  test(`couche ${nom} : tout le contenu est dans un repere (axe region)`, async ({ page }) => {
    test.setTimeout(60_000);
    if (couche) {
      await page.addInitScript((c) => {
        localStorage.setItem("nahual-couche", c);
        localStorage.setItem("nahual-reading-mode", "1");
      }, couche);
    }
    await page.goto("/fr?veille=off");
    await page.waitForTimeout(6000);
    const r = await new AxeBuilder({ page }).withRules(["region"]).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
  });
}

test("tant que le voile est la, Tab ne quitte pas ses portes", async ({ page }) => {
  await page.goto("/fr?veille=off");
  await page.locator("[data-veil] button").first().waitFor({ state: "visible", timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    const dansLeVoile = await page.evaluate(() => {
      const voile = document.querySelector("[data-veil]");
      const foyer = document.documentElement.getAttribute("data-foyer");
      const actif = document.activeElement;
      // Sortir de la page vers le navigateur (body) est permis ; viser un
      // element derriere le voile ne l'est pas.
      return foyer === "done" || !actif || actif === document.body || !!(voile && voile.contains(actif));
    });
    expect.soft(dansLeVoile, `Tab ${i + 1} : le focus ne vise rien derriere le voile`).toBe(true);
  }
});
