import { test, expect, devices, type Page } from "@playwright/test";
import { defilerDansLArc } from "./arc";

/**
 * LA ROSE DES CHEMINS (08/12, E1).
 *
 * Le panel de visiteurs : les quatre voyants decrochaient sur « A toi de
 * choisir », qui ne proposait rien a choisir. La fin de l'accueil pose
 * maintenant les quatre directions autour du cerf, orientees comme le
 * Fejervary-Mayer (l'Est en haut), noms seuls.
 *
 * Oracles, en bas de l'accueil, sur telephone et sur bureau : quatre liens,
 * dans l'ordre de lecture du panel, vers leurs pages ; chacun a sa place du
 * codex ; des cibles d'au moins 44 px ; aucun sous la bande. A mi-parcours,
 * la rose ne se voit pas.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function enBas(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(1500);
}

const lireRose = (page: Page) =>
  page.evaluate(() => {
    const nav = document.querySelector('nav[data-rose]');
    const bande = document.querySelector("footer.siteFooter")!.getBoundingClientRect();
    const liens = [...(nav?.querySelectorAll("a") ?? [])].map((a) => {
      const r = a.getBoundingClientRect();
      return {
        nom: (a.textContent ?? "").trim(),
        href: a.getAttribute("href"),
        visible: a.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        w: r.width,
        h: r.height,
        sousLaBande: Math.max(0, r.bottom - bande.top),
      };
    });
    return { label: nav?.getAttribute("aria-label") ?? null, liens };
  });

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("en bas de l'accueil, les quatre chemins autour du cerf", async ({ page }) => {
      test.setTimeout(150_000);
      await enBas(page);
      const { label, liens } = await lireRose(page);
      expect(label, "la rose est un repere de navigation nomme").toBeTruthy();
      expect(liens.map((l) => l.nom)).toEqual(["Projets", "Contact", "Services", "Mémoire"]);
      expect(liens.map((l) => l.href)).toEqual(["/fr/projets", "/fr/contact", "/fr/services", "/fr/memoire"]);
      for (const l of liens) {
        expect(l.visible, `${l.nom} visible`).toBe(true);
        expect(Math.min(l.w, l.h), `${l.nom} : cible de 44 px`).toBeGreaterThanOrEqual(44);
        expect(l.sousLaBande, `${l.nom} sous la bande`).toBe(0);
      }
      const par = Object.fromEntries(liens.map((l) => [l.nom, l]));
      const ys = liens.map((l) => l.y);
      const xs = liens.map((l) => l.x);
      expect(par["Services"].y, "l'Est en haut").toBe(Math.min(...ys));
      expect(par["Contact"].y, "l'Ouest en bas").toBe(Math.max(...ys));
      expect(par["Mémoire"].x, "le Nord a gauche").toBe(Math.min(...xs));
      expect(par["Projets"].x, "le Sud a droite").toBe(Math.max(...xs));
    });

    test("mouvement reduit : la rose attend le bas de la page, et le texte lui cede la place", async ({ browser }) => {
      test.setTimeout(150_000);
      const ctx = await browser.newContext({ ...appareil, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await page.goto("/fr?shaders-prod");
      await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
      await page.waitForTimeout(1500);
      const enHaut = await lireRose(page);
      expect(enHaut.liens.filter((l) => l.visible).map((l) => l.nom), "en haut, la rose recouvre la pile de texte").toEqual([]);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(1200);
      const enBasReduit = await lireRose(page);
      expect(enBasReduit.liens.filter((l) => l.visible).map((l) => l.nom), "en bas, la rose ne se montre pas").toEqual(["Projets", "Contact", "Services", "Mémoire"]);
      const pile = await page.evaluate(() => Number(getComputedStyle(document.querySelector("[data-scene-overlay]")!).opacity));
      expect(pile, "la pile de texte reste par-dessus la rose").toBeLessThan(0.05);
      await ctx.close();
    });

    test("a mi-parcours, la rose ne se voit pas", async ({ page }) => {
      test.setTimeout(150_000);
      await page.goto("/fr?shaders-prod");
      await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
      await defilerDansLArc(page, 0.58);
      await page.waitForTimeout(1500);
      const { liens } = await lireRose(page);
      expect(liens.length, "la rose existe dans la page").toBe(4);
      expect(liens.filter((l) => l.visible).map((l) => l.nom)).toEqual([]);
    });
  });
}

/**
 * AU CLAVIER (13/12, N4). La rose etait cachee par `visibility: hidden` tant
 * que le recit n'etait pas fini : la tabulation sautait du « IV » de la
 * jauge au pied de page, et les quatre chemins n'etaient jamais atteints.
 * Desormais, depuis le haut de la page, la tabulation entre dans la rose et
 * la page descend a la fin du recit, ou le lien qui a le focus se voit.
 */
async function tabulerJusquALaRose(page: Page, max = 60): Promise<string> {
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press("Tab");
    const ou = await page.evaluate(() => (document.activeElement?.closest("nav[data-rose]") ? "rose" : document.activeElement?.closest("footer.siteFooter") ? "pied" : null));
    if (ou) return ou;
  }
  return "nulle part";
}

const focusVisible = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return { nom: (a?.textContent ?? "").trim(), visible: !!a?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && Number(getComputedStyle(a.closest("[data-bloc]")!).opacity) > 0.99 };
  });

test.describe("au clavier (13/12, N4)", () => {
  for (const reduit of [false, true]) {
    test(`depuis le haut, la tabulation atteint la rose, et le lien qui a le focus se voit${reduit ? " (mouvement reduit)" : ""}`, async ({ browser }) => {
      test.setTimeout(150_000);
      const ctx = await browser.newContext({ ...BUREAU, viewport: { width: 1440, height: 900 }, reducedMotion: reduit ? "reduce" : "no-preference" });
      const page = await ctx.newPage();
      await page.goto("/fr?shaders-prod&veille=off");
      await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
      await page.waitForTimeout(1500);
      expect(await tabulerJusquALaRose(page), "la tabulation entre dans la rose avant le pied de page").toBe("rose");
      await expect.poll(() => focusVisible(page), { message: "le lien qui a le focus se voit", timeout: 5000 }).toEqual({ nom: "Projets", visible: true });
      await ctx.close();
    });
  }
});
