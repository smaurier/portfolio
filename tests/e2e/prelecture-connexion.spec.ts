import { test, expect, type Page } from "@playwright/test";

/**
 * LA PRELECTURE SE RETIENT SUR UNE CONNEXION DEGRADEE (09/12, R10).
 *
 * Depuis l'accueil, le site precharge les modeles des autres directions
 * (environ 800 Ko : le serpent, les colibris, les porteuses, Xolotl), pour
 * que le voyage soit instantane. Voulu, sauf pour qui paie ses donnees ou
 * vit en 2G : `prelectureBienvenue` (mount-for-direction) les retient alors.
 * Ce test le verifie dans un vrai navigateur, et montre d'abord qu'avec une
 * connexion normale ils partent bien : sinon il ne prouverait rien.
 */
const AUTRES = ["xiuhcoatl.glb", "hummingbird-poly.glb", "cihuateotl.glb", "xolotl.glb"];

async function modelesDemandes(page: Page, connexion: { saveData?: boolean; effectiveType?: string } | null): Promise<string[]> {
  if (connexion) {
    await page.addInitScript((c) => {
      Object.defineProperty(navigator, "connection", { value: c, configurable: true });
    }, connexion);
  }
  const demandes: string[] = [];
  page.on("request", (r) => {
    const nom = AUTRES.find((m) => r.url().endsWith(`/models/${m}`));
    if (nom) demandes.push(nom);
  });
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(10_000);
  return [...new Set(demandes)];
}

test("connexion normale : l'accueil precharge les autres directions", async ({ page }) => {
  test.setTimeout(180_000);
  expect((await modelesDemandes(page, null)).length, "sans prelecture, ce test ne prouverait rien").toBeGreaterThan(0);
});

test("economie de donnees : l'accueil ne precharge rien des autres directions", async ({ page }) => {
  test.setTimeout(180_000);
  expect(await modelesDemandes(page, { saveData: true, effectiveType: "4g" })).toEqual([]);
});

test("2G : l'accueil ne precharge rien des autres directions", async ({ page }) => {
  test.setTimeout(180_000);
  expect(await modelesDemandes(page, { saveData: false, effectiveType: "2g" })).toEqual([]);
});
