import { test, expect, devices } from "@playwright/test";

/**
 * LA COUCHE TEXTE, UNE PAGE (28/12). Le matin (#258), elle ressemblait a un
 * etat d'erreur : une colonne etroite decalee a gauche, rien de la
 * direction ; elle a pris une colonne centree et un filet a la couleur de
 * la direction. Le soir, Sylvain sur la prod : « La couche texte devrait
 * alors prendre toute la surface je pense et ne pas rester dans des
 * encadres ! ». Il restait une colonne dans un grand cadre, des cartes dans
 * le cadre, et l'accueil gardait ses cartes placees pour la scene (le III en
 * haut a gauche, le chant dans une boite en bas a droite).
 *
 * Desormais : aucun cadre (ni fond, ni ombre, ni flou), la page entiere est
 * le papier ; le texte grandit et la colonne, toujours mesuree pour la
 * lecture, prend au moins la moitie d'un ecran de bureau. Vu rouge sur la
 * prod le 28/12 au soir.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;
const PAGES = ["/fr", "/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire"];

type Mesure = {
  colonnes: { gauche: number; droite: number; largeur: number }[];
  largeurEcran: number;
  corps: number;
  filet: number;
  cadres: string[];
  colles: string[];
};

for (const [appareil, opts] of [["telephone", PIXEL_7], ["bureau", { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }]] as const) {
  for (const chemin of PAGES) {
    test(`couche Texte, ${appareil}, ${chemin} : une page sans cadre, la colonne centree prend la surface`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ ...opts });
      await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "parole"));
      const page = await ctx.newPage();
      await page.goto(`${chemin}?veille=off`);
      await expect(page.locator("body")).toHaveClass(/reading-mode/, { timeout: 60_000 });
      await page.waitForTimeout(800);
      const m: Mesure = await page.evaluate(() => {
        const largeurEcran = document.documentElement.clientWidth;
        const colonnesEl = [...document.querySelectorAll("main[data-direction] .contentPage, [data-scene-overlay] [data-bloc], .cantarFlow .cantar")] as HTMLElement[];
        const colonnes = colonnesEl
          .filter((el) => el.getBoundingClientRect().height > 0)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { gauche: r.left, droite: largeurEcran - r.right, largeur: r.width };
          });
        // Le corps du texte : le premier paragraphe de la colonne.
        const p = document.querySelector("main[data-direction] .contentPage p, [data-scene-overlay] p") as HTMLElement | null;
        const corps = p ? parseFloat(getComputedStyle(p).fontSize) : 0;
        const main = document.querySelector("main") as HTMLElement | null;
        const filet = main ? parseFloat(getComputedStyle(main).borderTopWidth) : 0;
        const cadres: string[] = [];
        const racines = [...document.querySelectorAll("main, [data-scene-overlay], .cantarFlow, .seuilTete")];
        const vus = new Set<Element>();
        for (const r of racines) {
          for (const el of [r, ...r.querySelectorAll("*")]) {
            if (vus.has(el)) continue;
            vus.add(el);
            // Les controles gardent leur forme (un bouton est un bouton) ; la
            // demonstration d'accessibilite garde son echo encadre.
            if (el.closest("a, button, input, select, textarea, .demoA11yEcho")) continue;
            const s = getComputedStyle(el);
            if (s.display === "none" || s.visibility === "hidden") continue;
            const b = el.getBoundingClientRect();
            if (b.width < 40 || b.height < 20) continue;
            const c = s.backgroundColor;
            const alpha = c === "transparent" ? 0 : c.startsWith("rgba") ? parseFloat(c.split(",")[3]) : 1;
            const raisons = [
              alpha > 0.02 ? "fond" : "",
              s.boxShadow !== "none" ? "ombre" : "",
              s.backdropFilter && s.backdropFilter !== "none" ? "flou" : "",
            ].filter(Boolean);
            if (raisons.length) cadres.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} (${raisons.join(", ")})`);
          }
        }
        // Le titre d'un chapitre et sa phrase ne partagent jamais une ligne
        // (« II · LE REGARDLe cerf t'a remarque », vu le 28/12 au soir).
        const colles = ([...document.querySelectorAll("[data-scene-overlay] [class*='chapterLine']")] as HTMLElement[])
          .filter((l) => l.previousElementSibling && l.getBoundingClientRect().top < l.previousElementSibling.getBoundingClientRect().bottom - 1)
          .map((l) => l.textContent ?? "");
        return { colonnes, largeurEcran, corps, filet, cadres: [...new Set(cadres)], colles };
      });
      expect(m.cadres, "aucun cadre dans la page").toEqual([]);
      expect(m.colles, "le titre du chapitre et sa phrase sur deux lignes").toEqual([]);
      expect(m.colonnes.length, "la colonne existe").toBeGreaterThan(0);
      for (const c of m.colonnes) {
        expect(Math.abs(c.gauche - c.droite), `colonne centree : marges ${c.gauche.toFixed(0)} / ${c.droite.toFixed(0)}`).toBeLessThanOrEqual(m.largeurEcran * 0.06);
        const part = appareil === "bureau" ? 0.5 : 0.85;
        expect(c.largeur, `la colonne prend la surface (${c.largeur.toFixed(0)} px sur ${m.largeurEcran})`).toBeGreaterThanOrEqual(m.largeurEcran * part);
      }
      expect(m.corps, "le texte grandit").toBeGreaterThanOrEqual(appareil === "bureau" ? 19 : 17);
      if (chemin !== "/fr") expect(m.filet, "un filet a la couleur de la direction").toBeGreaterThan(0);
      await ctx.close();
    });
  }
}
