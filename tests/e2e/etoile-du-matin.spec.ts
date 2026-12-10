import { test, expect } from "@playwright/test";

/**
 * L'ETOILE DU MATIN (10/12, PH1, choix de Sylvain : A).
 *
 * En face sombre, le ciel de l'Est etait un aplat noir. A l'arrivee, avant
 * le jour : Venus (d'ou partiront les dards de l'aube) et un pale liseré
 * d'aube. En face claire, c'est le jour : ni l'une ni l'autre.
 */
async function ciel(face: "dark" | "light", page: import("@playwright/test").Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.emulateMedia({ colorScheme: face });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr/services?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const scene = (window as unknown as { __nahualR3f: { scene: { getObjectByName: (n: string) => { visible: boolean; material: { opacity: number } } | undefined } } }).__nahualR3f.scene;
    const lire = (n: string) => {
      const o = scene.getObjectByName(n);
      return o ? { visible: o.visible, opacite: o.material.opacity } : null;
    };
    return { etoile: lire("EtoileDuMatin"), lisere: lire("LisereAube") };
  });
}

test("face sombre, a l'arrivee a l'Est : l'etoile du matin brille, l'aube point", async ({ page }) => {
  test.setTimeout(180_000);
  const { etoile, lisere } = await ciel("dark", page);
  expect(etoile, "Venus est dans le ciel").not.toBeNull();
  expect(etoile!.visible && etoile!.opacite > 0.6, `Venus brille (${JSON.stringify(etoile)})`).toBe(true);
  expect(lisere!.visible && lisere!.opacite > 0.2, `l'aube point (${JSON.stringify(lisere)})`).toBe(true);
});

test("face claire : c'est le jour, ni etoile ni liseré", async ({ page }) => {
  test.setTimeout(180_000);
  const { etoile, lisere } = await ciel("light", page);
  expect(etoile?.visible ?? false).toBe(false);
  expect(lisere?.visible ?? false).toBe(false);
});
