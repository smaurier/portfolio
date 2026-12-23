import { test, expect, devices } from "@playwright/test";

/**
 * CHANGER DE LANGUE GARDE LA FACE ET LA COUCHE (22/12, lot 1 de l'audit a
 * sept regards : COMB-01 a 03, ROB-01, ROB-07).
 *
 * Changer de langue remontait la mise en page racine sans recharger le
 * document : React vide alors les attributs de <html>, et les scripts poses
 * avant le premier affichage ne se rejouent pas. La face sautait (le
 * miroir disait le contraire de l'ecran), la couche choisie disparaissait,
 * et chaque lecture de la couche manquante creait un contexte WebGL de test
 * jamais libere : 5 a 10 par changement, jusqu'a ce que Chrome tue le plus
 * ancien, qui peut etre celui de la scene. La 404 n'avait pas de couche
 * non plus, et ouvrait une dizaine de contextes.
 *
 * L'oracle compte les contextes WebGL encore VIVANTS dans le document
 * courant : une sonde rendue aussitot ne compte pas, la scene compte pour un.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } });

type Fenetre = Window & { __contextesWebgl?: WebGLRenderingContext[] };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const vues = new WeakSet<HTMLCanvasElement>();
    const w = window as Fenetre;
    w.__contextesWebgl = [];
    const origine = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...reste: unknown[]) {
      const ctx = (origine as (this: HTMLCanvasElement, t: string, ...r: unknown[]) => unknown).call(this, type, ...reste);
      if (ctx && /webgl/.test(type) && !vues.has(this)) {
        vues.add(this);
        w.__contextesWebgl?.push(ctx as WebGLRenderingContext);
      }
      return ctx;
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
});

test("changer de langue garde la face et la couche, sans contextes WebGL en trop", async ({ page }) => {
  test.setTimeout(120_000);
  // La nuit et la planche, choisies par le visiteur (la face du systeme est le jour).
  await page.addInitScript(() => {
    localStorage.setItem("nahual-theme", "dark");
    localStorage.setItem("nahual-couche", "amatl");
  });
  await page.goto("/fr?veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 60_000 });
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");

  await page.locator('.langSwitcher a[hreflang="en"]').first().click();
  await page.waitForURL(/\/en(\/|$|\?)/, { timeout: 30_000 });
  await page.waitForTimeout(5000);

  const apres = await page.evaluate(() => {
    const w = window as Fenetre;
    const h = document.documentElement;
    return {
      theme: h.getAttribute("data-theme"),
      couche: h.getAttribute("data-couche"),
      vivants: (w.__contextesWebgl ?? []).filter((c) => !c.isContextLost()).length,
    };
  });
  expect.soft(apres.theme, "la face choisie (nuit) survit au changement de langue").toBe("dark");
  expect.soft(apres.couche, "la couche choisie (planche) survit au changement de langue").toBe("amatl");
  // La planche n'a pas de scene : aucun contexte ne doit rester en vie.
  expect.soft(apres.vivants, "contextes WebGL encore vivants apres le changement de langue").toBe(0);
});

test("la 404 a sa couche, sans contextes WebGL en trop", async ({ page }) => {
  test.setTimeout(60_000);
  const reponse = await page.goto("/fr/introuvable-xyz?veille=off");
  expect(reponse?.status()).toBe(404);
  await page.waitForTimeout(6000);
  const etat = await page.evaluate(() => ({
    couche: document.documentElement.getAttribute("data-couche"),
    vivants: ((window as Fenetre).__contextesWebgl ?? []).filter((c) => !c.isContextLost()).length,
  }));
  expect.soft(etat.couche, "la 404 porte une couche").not.toBeNull();
  // La scene seule : les sondes sont rendues aussitot.
  expect.soft(etat.vivants, "contextes WebGL encore vivants sur la 404").toBeLessThanOrEqual(1);
});
