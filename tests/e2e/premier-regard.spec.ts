import { devices, expect, test, type Page } from "@playwright/test";
import { parseCouleurCss } from "../../src/lib/contraste-wcag";
import { boiteDuCerf, contrastesSurLaScene, croise, textesDe } from "./cerf-et-texte";

/**
 * LE PREMIER REGARD (29/12, #278). Sylvain, sur la prod : « le probleme est
 * la carte qui prend toute la place, on doit faire quelque chose pour ca.
 * Le point focal doit aussi toujours rester le cerf. » Au telephone, la
 * carte du hero recouvrait le cerf ; au bureau, elle pesait plus que lui.
 *
 * Sa reco prise (« OK pour tout ») : la carte devient une legende. Le titre,
 * la ligne qui dit qui et quoi (E8) et l'appel se posent sur la scene, sans
 * plaque, lisibles par un fondu discret du cote du texte ; au telephone le
 * cerf monte dans le cadre, comme sur les quatre autres pages (N11), et le
 * texte tient le bas.
 *
 * Oracles, au premier cadre apres le voile, au bureau et au telephone, dans
 * les deux faces :
 * - aucun bloc de texte du hero ne croise le cerf ;
 * - au telephone, le cerf tient au moins 15 % de la hauteur (#278) ;
 * - le hero n'a pas de plaque (ni fond, ni image de fond) ;
 * - chaque texte tient 4,5:1 sur ce qui passe derriere lui (le texte
 *   masque, la capture lit la scene et le fondu, 95 % des points comptes).
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function accueil(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(3000);
}

/** Les trois textes du hero : le titre, la ligne qui dit qui et quoi, l'appel. */
const textesDuHero = (page: Page) => textesDe(page, '[data-bloc="hero"] :is(h1, p, a)');

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  for (const face of ["dark", "light"] as const) {
    test.describe(`${nom}, face ${face === "dark" ? "nuit" : "jour"}`, () => {
      test.use({ ...appareil, colorScheme: face });

      test("le cerf reste le point focal : la legende ne le couvre pas, il se voit", async ({ page }) => {
        test.setTimeout(150_000);
        await accueil(page);
        const cerf = await boiteDuCerf(page);
        expect(cerf, "le cerf est dans la scene").not.toBeNull();
        const vh = page.viewportSize()!.height;
        for (const t of await textesDuHero(page)) {
          expect(croise(t, cerf!), `« ${t.nom} » croise le cerf (${JSON.stringify(cerf)})`).toBe(false);
        }
        if (nom === "telephone") expect(cerf!.h / vh, "part de la hauteur tenue par le cerf").toBeGreaterThanOrEqual(0.15);
      });

      test("la legende n'a pas de plaque, et chaque texte se lit sur la scene", async ({ page }) => {
        test.setTimeout(150_000);
        await accueil(page);
        const plaque = await page.locator('[data-bloc="hero"]').evaluate((e) => {
          const s = getComputedStyle(e);
          return { image: s.backgroundImage, couleur: s.backgroundColor };
        });
        expect(plaque.image, "pas d'image de fond").toBe("none");
        expect(parseCouleurCss(plaque.couleur)[3], "pas de fond").toBe(0);

        const textes = await textesDuHero(page);
        // On masque le texte (et le trait de l'appel) : la capture lit ce qui
        // passe derriere, scene et fondu compris.
        const masque = '[data-bloc="hero"] :is(h1, p, a, a *) { color: transparent !important; text-shadow: none !important; border-color: transparent !important; }';
        for (const c of await contrastesSurLaScene(page, textes, masque)) {
          expect(c.p5, `« ${c.nom} » sur la scene (fond median ${c.fondMedian.toFixed(3)})`).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
}
