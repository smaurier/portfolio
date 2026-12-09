import { test, expect, devices, type Page } from "@playwright/test";
import { defilerDansLArc } from "./arc";

/**
 * LE DEPLIAGE DE LA BOUSSOLE (09/12, E1 tranche 3).
 *
 * Le geste inverse du voile : a la fin de l'accueil, les quatre points de la
 * boussole en sortent et se posent autour du cerf, a leur place de la rose,
 * dans la course du soleil (lib/depliage) ; quand on remonte, ils s'y
 * replient.
 *
 * Oracle : on suit chaque point volant image par image (une sonde en
 * requestAnimationFrame, posee avant le defilement). Il doit partir de la
 * boussole, finir sur le point de la rose, et les quatre se poser dans
 * l'ordre du soleil ; au repli, finir dans la boussole. Pendant que la rose
 * est depliee, la boussole est vide de ses quatre points (pas du Centre), et
 * elle reste a l'ecran sur telephone, sinon le geste partirait de rien.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

const SOLEIL = ["dore", "turquoise", "cendre", "obsidienne"] as const;
type Pt = { x: number; y: number };
/** A chaque image : le point volant (null s'il est cache), et au meme instant
 *  son point dans la boussole et sa place dans la rose (la bande pousse la
 *  boussole en bas de page : on la compare a elle-meme, pas a un releve). */
type Echantillon = { t: number; pos: Record<string, Pt | null>; boussole: Record<string, Pt>; rose: Record<string, Pt> };

async function arriver(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
}

/** Pose la sonde : pendant `duree` ms, la position de chaque point volant visible. */
async function sonder(page: Page, duree: number) {
  await page.evaluate((ms) => {
    const w = window as unknown as { __echantillons: unknown[] };
    w.__echantillons = [];
    const t0 = performance.now();
    const centre = (el: Element | null) => {
      const r = el!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const lire = () => {
      const pos: Record<string, { x: number; y: number } | null> = {};
      const boussole: Record<string, { x: number; y: number }> = {};
      const rose: Record<string, { x: number; y: number }> = {};
      for (const dir of ["dore", "turquoise", "cendre", "obsidienne"]) {
        boussole[dir] = centre(document.querySelector(`[data-compass-direction="${dir}"]`));
        rose[dir] = centre(document.querySelector(`[data-point="${dir}"]`));
        const v = document.querySelector<HTMLElement>(`[data-volant="${dir}"]`);
        pos[dir] = !v || Number(getComputedStyle(v).opacity) < 0.01 ? null : centre(v);
      }
      const t = performance.now() - t0;
      w.__echantillons.push({ t, pos, boussole, rose });
      if (t < ms) requestAnimationFrame(lire);
    };
    requestAnimationFrame(lire);
  }, duree);
}

const lireEchantillons = (page: Page) =>
  page.evaluate(() => (window as unknown as { __echantillons: Echantillon[] }).__echantillons);

const opacitesBoussole = (page: Page) =>
  page.evaluate((dirs) => dirs.map((dir) => {
    const b = document.querySelector(`[data-compass-direction="${dir}"]`);
    return b ? Number(getComputedStyle(b, "::before").opacity) : -1;
  }), [...SOLEIL]);

const distance = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** L'ecart median entre deux images de la sonde, pour lire un echec. */
function cadence(echantillons: Echantillon[]): string {
  const ecarts = echantillons.slice(1).map((e, i) => e.t - echantillons[i].t).sort((a, b) => a - b);
  return `${Math.round(ecarts[Math.floor(ecarts.length / 2)] ?? 0)} ms par image, au pire ${Math.round(ecarts[ecarts.length - 1] ?? 0)}`;
}

/**
 * « Pres de » se juge relativement au trajet : sous charge, les images
 * s'espacent (jusqu'a 100 ms), et le dernier releve d'un point peut tomber
 * a un dixieme du chemin de son arrivee. Un point a 15 % de son trajet est
 * a son bout, pas en route.
 */
const PRES = 0.15;

function vols(echantillons: Echantillon[], dir: string) {
  return echantillons
    .filter((e) => e.pos[dir])
    .map((e) => ({ t: e.t, p: e.pos[dir]!, boussole: e.boussole[dir], rose: e.rose[dir] }));
}

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("en bas, les quatre points sortent de la boussole et se posent autour du cerf, dans la course du soleil ; en remontant, ils s'y replient", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);

      await sonder(page, 4000);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(4500);
      const depliage = await lireEchantillons(page);

      const poses: number[] = [];
      for (const dir of SOLEIL) {
        const v = vols(depliage, dir);
        expect(v.length, `${dir} a vole`).toBeGreaterThan(5);
        const trajet = distance(v[0].boussole, v[v.length - 1].rose);
        expect(distance(v[0].p, v[0].boussole) / trajet, `${dir} part de la boussole (${cadence(depliage)})`).toBeLessThan(PRES);
        expect(distance(v[v.length - 1].p, v[v.length - 1].rose) / trajet, `${dir} se pose a sa place (${cadence(depliage)})`).toBeLessThan(PRES);
        poses.push(v[v.length - 1].t);
      }
      expect([...poses].sort((a, b) => a - b), "l'ordre du soleil : Est, Sud, Ouest, Nord").toEqual(poses);

      const apres = await page.evaluate(() => ({
        noms: [...document.querySelectorAll("nav[data-rose] a")].map((a) => Number(getComputedStyle(a.lastElementChild!).opacity)),
        points: [...document.querySelectorAll("[data-point]")].map((p) => Number(getComputedStyle(p).opacity)),
        boussoleVisible: document.querySelector("[data-compass-direction]")!.closest("nav")!.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      }));
      expect(apres.noms, "les noms se sont leves").toEqual([1, 1, 1, 1]);
      expect(apres.points, "les points de la rose ont pris le relais").toEqual([1, 1, 1, 1]);
      expect(apres.boussoleVisible, "la boussole reste a l'ecran, le geste en part").toBe(true);
      for (const o of await opacitesBoussole(page)) expect(o, "la boussole s'est videe de ses quatre points").toBeLessThan(0.3);

      await sonder(page, 3000);
      await defilerDansLArc(page, 0.58);
      await page.waitForTimeout(3500);
      const repli = await lireEchantillons(page);
      for (const dir of SOLEIL) {
        const v = vols(repli, dir);
        expect(v.length, `${dir} est revenu en volant`).toBeGreaterThan(3);
        const trajet = distance(v[0].rose, v[v.length - 1].boussole);
        expect(distance(v[v.length - 1].p, v[v.length - 1].boussole) / trajet, `${dir} se replie dans la boussole (${cadence(repli)})`).toBeLessThan(PRES);
      }
      for (const o of await opacitesBoussole(page)) expect(o, "la boussole a retrouve ses points").toBeGreaterThan(0.9);
    });

    test("mouvement reduit : aucun vol, la rose est la d'emblee en bas de la page", async ({ browser }) => {
      test.setTimeout(150_000);
      const ctx = await browser.newContext({ ...appareil, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await arriver(page);
      await sonder(page, 2500);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(3000);
      const echantillons = await lireEchantillons(page);
      for (const dir of SOLEIL) expect(vols(echantillons, dir).length, `${dir} ne vole pas`).toBe(0);
      const noms = await page.evaluate(() =>
        [...document.querySelectorAll("nav[data-rose] a")].map((a) => Number(getComputedStyle(a.lastElementChild!).opacity)),
      );
      expect(noms).toEqual([1, 1, 1, 1]);
      for (const o of await opacitesBoussole(page)) expect(o, "la boussole garde ses points").toBeGreaterThan(0.9);
      await ctx.close();
    });
  });
}
