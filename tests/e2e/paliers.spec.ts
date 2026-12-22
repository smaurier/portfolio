import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LES PALIERS DE QUALITE, DE BOUT EN BOUT (10/12, R3, lib/paliers).
 *
 * Remplace detection-perf-faible.spec : avant, une machine lente aux
 * premieres secondes passait en eco POUR TOUJOURS (ecrit dans le stockage).
 * Desormais : un cran apres 2 s de lenteur (sobre : resolution plafonnee a
 * 1), un autre 10 s plus tard (eco), et on remonte quand la machine retrouve
 * la cadence. Rien n'est ecrit. Le choix du visiteur prime.
 *
 * Depuis le 13/12 (N1), rien n'est juge avant que la scene se soit posee
 * apres l'arrivee : la cadence tenue 1 s, ou 10 s au plus tard. Une machine
 * toujours lente cede donc vers 12 s apres l'arrivee, et non plus 3,5 s
 * apres le voile.
 *
 * Une machine lente est simulee comme le faisait le test d'origine : un
 * requestAnimationFrame retarde, pose avant tout script ; ici on peut le
 * relacher en cours de visite (`__lent`). Ecran de densite 2 : la pleine
 * qualite y rend a 2, le palier sobre a 1, ce qui se lit sur le renderer.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;
test.use({ ...BUREAU, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

async function arriver(page: Page, lent: boolean, eco: string | null = null) {
  await page.addInitScript(
    ({ lent, eco }) => {
      localStorage.setItem("nahual-sound-choice", "off");
      if (eco !== null) localStorage.setItem("nahual-eco", eco);
      const w = window as unknown as { __lent: boolean };
      w.__lent = lent;
      const natif = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb: FrameRequestCallback) => (w.__lent ? (window.setTimeout(() => natif(cb), 40) as unknown as number) : natif(cb));
    },
    { lent, eco },
  );
  // N16 (22/12) : `?shaders-prod` pose `__nahualR3f` sur une construction de
  // production (lib/sonde.ts) ; sans lui, le test ne tournait que sur le serveur de dev.
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });
}

const ratio = (page: Page) => page.evaluate(() => (window as unknown as { __nahualR3f: { gl: { getPixelRatio: () => number } } }).__nahualR3f.gl.getPixelRatio());
const html = (page: Page) => page.locator("html");

test("une machine lente descend d'un cran, puis d'un autre, remonte a la cadence, et rien n'est ecrit", async ({ page }) => {
  test.setTimeout(180_000);
  await arriver(page, true);
  await expect(html(page)).toHaveAttribute("data-palier", "1", { timeout: 20_000 });
  await expect.poll(() => ratio(page), { message: "sobre : la resolution tombe a 1", timeout: 5000 }).toBe(1);
  await expect(html(page)).toHaveAttribute("data-palier", "2", { timeout: 20_000 });
  expect(await page.evaluate(() => localStorage.getItem("nahual-eco")), "rien n'est ecrit : la visite suivante repart en pleine qualite").toBeNull();
  await page.evaluate(() => ((window as unknown as { __lent: boolean }).__lent = false));
  await expect(html(page), "revenue a la cadence, elle remonte d'un cran").toHaveAttribute("data-palier", "1", { timeout: 25_000 });
});

test("une machine qui tient la cadence reste en pleine qualite", async ({ page }) => {
  test.setTimeout(150_000);
  await arriver(page, false);
  await page.waitForTimeout(8000);
  await expect(html(page)).toHaveAttribute("data-palier", "0");
  expect(await ratio(page)).toBe(2);
});

test("l'arrivee et le travail qui la suit ne comptent pas : lente jusqu'a 3 s apres l'arrivee, puis a la cadence, elle reste en pleine qualite (13/12, N1)", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    const w = window as unknown as { __pirePalier: number };
    w.__pirePalier = 0;
    setInterval(() => {
      w.__pirePalier = Math.max(w.__pirePalier, Number(document.documentElement?.getAttribute("data-palier") ?? 0));
    }, 50);
  });
  await arriver(page, true);
  await page.waitForFunction(() => document.documentElement.dataset.foyer === "done", null, { timeout: 30_000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => ((window as unknown as { __lent: boolean }).__lent = false));
  await page.waitForTimeout(6000);
  await expect(html(page)).toHaveAttribute("data-palier", "0");
  const pire = await page.evaluate(() => (window as unknown as { __pirePalier: number }).__pirePalier);
  expect(pire, "le telephone de Sylvain tombait en sobre 2,4 s apres l'arrivee, et n'en remontait pas").toBe(0);
});

test("le choix du visiteur prime : son mode eco, meme eteint, suspend les paliers", async ({ page }) => {
  test.setTimeout(150_000);
  await arriver(page, true, "0");
  await page.waitForTimeout(8000);
  await expect(html(page)).not.toHaveAttribute("data-palier", /./);
  expect(await page.evaluate(() => localStorage.getItem("nahual-eco"))).toBe("0");
});
