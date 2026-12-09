import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LES ETINCELLES DU FOYER (09/12, E1, choix de Sylvain sur la planche : B).
 *
 * Les quatre points de la boussole la quittent en braises, s'allument en
 * passant sur le cerf, qui tient le feu du Centre, et se posent dans la rose
 * en etincelles (lib/etincelle). Elles vacillent, puis se reposent avant
 * cinq secondes (RGAA 13.8) ; le survol ou le focus clavier d'un chemin
 * ranime la sienne. Ni vacillement en mouvement reduit, ni en pause.
 *
 * Oracle : une sonde en requestAnimationFrame suit chaque point volant et
 * note s'il est allume ; le vacillement se lit dans les animations en cours
 * des etincelles de la rose (Web Animations API).
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;
const BUREAU_1440 = { ...BUREAU, viewport: { width: 1440, height: 900 } };

const SOLEIL = ["dore", "turquoise", "cendre", "obsidienne"] as const;
type Pt = { x: number; y: number };
type Echantillon = { pos: Record<string, Pt | null>; allume: Record<string, boolean>; cerf: Pt };

async function arriver(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
}

const enBas = (page: Page) => page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));

/** Pendant `duree` ms : chaque point volant visible, s'il est allume, et le cerf (le centre de la rose). */
async function sonder(page: Page, duree: number) {
  await page.evaluate((ms) => {
    const w = window as unknown as { __echantillons: unknown[] };
    w.__echantillons = [];
    const t0 = performance.now();
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const lire = () => {
      const pos: Record<string, { x: number; y: number } | null> = {};
      const allume: Record<string, boolean> = {};
      const rose: Record<string, { x: number; y: number }> = {};
      for (const dir of ["dore", "turquoise", "cendre", "obsidienne"]) {
        rose[dir] = centre(document.querySelector(`[data-point="${dir}"]`)!);
        const v = document.querySelector<HTMLElement>(`[data-volant="${dir}"]`);
        pos[dir] = !v || Number(getComputedStyle(v).opacity) < 0.01 ? null : centre(v);
        allume[dir] = !!v && v.dataset.allume !== undefined;
      }
      const cerf = { x: (rose.dore.x + rose.cendre.x) / 2, y: (rose.turquoise.y + rose.obsidienne.y) / 2 };
      w.__echantillons.push({ pos, allume, cerf });
      if (performance.now() - t0 < ms) requestAnimationFrame(lire);
    };
    requestAnimationFrame(lire);
  }, duree);
}

const lireEchantillons = (page: Page) =>
  page.evaluate(() => (window as unknown as { __echantillons: Echantillon[] }).__echantillons);

/** Les directions dont l'etincelle de la rose vacille en ce moment. */
const vacillent = (page: Page) =>
  page.evaluate(() =>
    ["dore", "turquoise", "cendre", "obsidienne"].filter((dir) =>
      document.querySelector(`[data-point="${dir}"]`)!.getAnimations({ subtree: true }).some((a) => a.playState === "running"),
    ),
  );

/** Chaque point de la rose porte une etincelle visible, rayons compris. */
const etincellesVisibles = (page: Page) =>
  page.evaluate(() =>
    ["dore", "turquoise", "cendre", "obsidienne"].map((dir) => {
      const rayons = document.querySelector(`[data-point="${dir}"] [data-rayons]`);
      return !!rayons && rayons.getBoundingClientRect().width > 14 && rayons.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    }),
  );

const distance = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", BUREAU_1440]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("les braises s'allument en passant sur le cerf, se posent en etincelles qui vacillent, puis se reposent avant cinq secondes", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);
      await sonder(page, 3500);
      await enBas(page);
      await page.waitForTimeout(2200);
      expect(await vacillent(page), "posees, les quatre etincelles vacillent").toEqual([...SOLEIL]);
      await page.waitForTimeout(1500);

      const echantillons = await lireEchantillons(page);
      for (const dir of SOLEIL) {
        const vol = echantillons.filter((e) => e.pos[dir]).map((e) => ({ p: e.pos[dir]!, allume: e.allume[dir], cerf: e.cerf }));
        expect(vol.length, `${dir} a vole`).toBeGreaterThan(5);
        expect(vol[0].allume, `${dir} quitte la boussole en braise`).toBe(false);
        expect(vol[vol.length - 1].allume, `${dir} arrive en etincelle`).toBe(true);
        const i = vol.findIndex((e) => e.allume);
        expect(vol.slice(i).every((e) => e.allume), `${dir} ne s'eteint pas en route`).toBe(true);
        const allumage = distance(vol[i].p, vol[i].cerf);
        expect(allumage, `${dir} s'allume plus pres du cerf qu'au depart`).toBeLessThan(distance(vol[0].p, vol[0].cerf));
        expect(allumage, `${dir} s'allume plus pres du cerf qu'a l'arrivee`).toBeLessThan(distance(vol[vol.length - 1].p, vol[vol.length - 1].cerf));
      }
      expect(await etincellesVisibles(page), "chaque chemin porte son etincelle").toEqual([true, true, true, true]);

      // La derniere se pose vers 1,3 s, et vacille 4,5 s : a 6,5 s, tout repose.
      await page.waitForTimeout(3000);
      expect(await vacillent(page), "au repos avant cinq secondes (RGAA 13.8)").toEqual([]);
    });
  });
}

test.describe("bureau, la main et le clavier", () => {
  test.use({ ...BUREAU_1440 });

  test("le survol ranime l'etincelle de son chemin, le focus clavier aussi, et seulement la sienne", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page);
    await enBas(page);
    await page.waitForTimeout(7000);
    expect(await vacillent(page), "au repos").toEqual([]);

    const liens = page.locator("nav[data-rose] a");
    await liens.nth(0).hover();
    await page.waitForTimeout(300);
    const survol = await vacillent(page);
    expect(survol, "le survol ranime une seule etincelle").toHaveLength(1);

    await page.mouse.move(5, 5);
    await page.waitForTimeout(5000);
    expect(await vacillent(page), "elle se repose").toEqual([]);

    await liens.nth(2).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await page.waitForTimeout(300);
    const cible = await liens.nth(2).locator("[data-point]").getAttribute("data-point");
    expect(await vacillent(page), "le focus clavier ranime la sienne").toContain(cible);
  });
});

test.describe("sans vacillement", () => {
  test.use({ ...BUREAU_1440 });

  test("mouvement reduit : les etincelles sont la, immobiles, meme au survol", async ({ browser }) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({ ...BUREAU_1440, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await arriver(page);
    await enBas(page);
    await page.waitForTimeout(2500);
    expect(await etincellesVisibles(page), "les etincelles sont la").toEqual([true, true, true, true]);
    expect(await vacillent(page), "immobiles").toEqual([]);
    await page.locator("nav[data-rose] a").nth(0).hover();
    await page.waitForTimeout(300);
    expect(await vacillent(page), "meme au survol").toEqual([]);
    await ctx.close();
  });

  test("en pause : elles se posent sans vaciller, et le survol ne les ranime pas", async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("nahual-paused", "1");
      } catch {
        /* stockage indisponible */
      }
    });
    await arriver(page);
    await enBas(page);
    await page.waitForTimeout(2500);
    expect(await etincellesVisibles(page), "les etincelles sont la").toEqual([true, true, true, true]);
    expect(await vacillent(page), "posees sans vaciller").toEqual([]);
    await page.locator("nav[data-rose] a").nth(0).hover();
    await page.waitForTimeout(300);
    expect(await vacillent(page), "le survol ne les ranime pas").toEqual([]);
  });
});
