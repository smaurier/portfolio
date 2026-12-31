import { devices, expect, test, type Page } from "@playwright/test";
import { boiteDuCerf, contrastesSurLaScene, croise, textesDe } from "./cerf-et-texte";

/**
 * LA 404 SUR LA SCENE (30/12/2026, #284 DA-18). Constat d'audit : “404 en
 * face jour : le texte traverse les bois du cerf, 404 minuscule”. Mesure du
 * 30/12 : a 1024 et a 1280 px, la colonne passe sur le cerf, bois et corps ;
 * le 404, a la moitie de son opacite, se perd dans la brume du jour.
 *
 * Le meme geste que le titre de l'accueil (#278, premier-regard.spec) : une
 * legende posee a cote du cerf, lisible par un voile fondu du cote du texte,
 * et un 404 qui se voit.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _d;
void _p;

const TEXTES = "main[data-not-found] :is(h1, p:not(.notFoundCode), a)";

async function introuvable(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/chemin-inexistant?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done" || document.documentElement.dataset.loaded === "true", null, {
    timeout: 120_000,
  });
  await page.waitForTimeout(3000);
}

for (const [l, h] of [
  [1024, 768],
  [1280, 720],
  [1440, 900],
] as const) {
  for (const face of ["light", "dark"] as const) {
    test.describe(`bureau ${l} x ${h}, face ${face === "light" ? "jour" : "nuit"}`, () => {
      test.use({ ...BUREAU, viewport: { width: l, height: h }, colorScheme: face });

      test("la 404 ne couvre pas le cerf, et son 404 se voit", async ({ page }) => {
        test.setTimeout(150_000);
        await introuvable(page);
        const cerf = await boiteDuCerf(page);
        expect(cerf, "le cerf est dans la scene").not.toBeNull();
        for (const t of await textesDe(page, TEXTES)) {
          expect(croise(t, cerf!), `« ${t.nom} » croise le cerf (${JSON.stringify(cerf)})`).toBe(false);
        }
        const code = await page.locator(".notFoundCode").boundingBox();
        expect(code!.height, "le 404 a la taille d'un signe, pas d'une note").toBeGreaterThanOrEqual(56);
      });
    });
  }
}

for (const face of ["light", "dark"] as const) {
  test.describe(`telephone, face ${face === "light" ? "jour" : "nuit"}`, () => {
    test.use({ ...PIXEL_7, colorScheme: face });

    // Au telephone, le texte est sous le cerf ; le 404, centre, tombait sur
    // ses pattes : aligne a gauche avec le texte, il passe a cote.
    test("ni le texte ni le 404 ne couvrent le cerf", async ({ page }) => {
      test.setTimeout(150_000);
      await introuvable(page);
      const cerf = await boiteDuCerf(page);
      expect(cerf, "le cerf est dans la scene").not.toBeNull();
      for (const t of await textesDe(page, `${TEXTES}, .notFoundCode`)) {
        expect(croise(t, cerf!), `« ${t.nom} » croise le cerf (${JSON.stringify(cerf)})`).toBe(false);
      }
    });
  });
}

test.describe("bureau 1280 x 720, face jour : le texte se lit sur la scene", () => {
  test.use({ ...BUREAU, viewport: { width: 1280, height: 720 }, colorScheme: "light" });

  test("chaque texte de la 404 tient 4,5:1 sur ce qui passe derriere lui", async ({ page }) => {
    test.setTimeout(150_000);
    await introuvable(page);
    const textes = await textesDe(page, TEXTES);
    const masque = "main[data-not-found] :is(h1, p, a, a *) { color: transparent !important; text-shadow: none !important; }";
    for (const c of await contrastesSurLaScene(page, textes, masque)) {
      expect(c.p5, `« ${c.nom} » sur la scene (fond median ${c.fondMedian.toFixed(3)})`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
