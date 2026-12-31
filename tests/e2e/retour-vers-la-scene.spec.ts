import { devices, expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LE RETOUR DE LA PLANCHE VERS LA SCENE (30/12/2026). Sylvain, 29/12 :
 * “revenir a la 3D parfois ne la charge que tres mal”.
 *
 * Mesure du 30/12 (docs/da/transitions-couches-etat-de-l-art.md, section 1) :
 * la planche se degageait sur une horloge fixe (1,2 s apres le clic), que
 * la scene soit prete ou non. Au bureau, la scene remontee rendait sa
 * premiere image vers 300 ms : 900 ms d'ecran fige apres le clic. Au
 * telephone (processeur ralenti), la premiere image venait de 600 a
 * 1 300 ms : la planche decouvrait un ecran noir. Et chaque retour recreait
 * tout : contexte, geometries, textures, programmes.
 *
 * Ce que le visiteur doit voir : la planche part des que la scene a rendu,
 * jamais avant ; et un aller-retour retrouve la scene en pause, sans la
 * recreer.
 */

type Fenetre = {
  __nahualR3f?: { gl: { info: { render: { frame: number } } } };
  __scene0?: unknown;
  __toile0?: Element | null;
  __t0?: number;
  __image?: number;
  __depart?: number;
};

const crans = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio");

/** Les sondes du retour : le clic, la premiere image de la scene apres lui, le depart de la planche. */
async function poserLesSondes(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("nahual-couche", "scene");
    const w = window as unknown as Fenetre;
    let scene: unknown = null;
    let image = 0;
    document.addEventListener(
      "click",
      () => {
        w.__t0 = performance.now();
        w.__image = undefined;
        w.__depart = undefined;
        scene = w.__nahualR3f;
        image = w.__nahualR3f?.gl.info.render.frame ?? 0;
      },
      true,
    );
    const tick = (t: number) => {
      if (w.__t0 !== undefined) {
        const s = w.__nahualR3f;
        if (w.__image === undefined && s) {
          // Une scene recreee a sa premiere image quand son compteur part de zero.
          const rendue = s !== scene ? s.gl.info.render.frame > 0 : s.gl.info.render.frame > image;
          if (rendue) w.__image = t - w.__t0;
        }
        // La planche part quand le retour par le trait commence a la
        // decouvrir (30/12) : l'encre se retire.
        const retour = document.querySelector<HTMLElement>('[data-bascule="traits-retour"]');
        if (w.__depart === undefined && retour && retour.dataset.phase && retour.dataset.phase !== "attente") w.__depart = t - w.__t0;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

async function ouvrirSurLaScene(page: Page) {
  await poserLesSondes(page);
  await page.goto("/fr?shaders-prod&veille=off");
  await passerLeVoile(page);
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  await page.waitForTimeout(2000);
}

async function allerSurLaPlanche(page: Page) {
  await crans(page).nth(1).click();
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 10_000 });
}

async function revenirALaScene(page: Page) {
  await crans(page).nth(0).click();
  // La planche qui part existe d'abord : sans cette attente, le compte a zero
  // passait avant meme le debut du retour.
  await expect(page.locator('[data-bascule="planche"]')).toBeAttached({ timeout: 5_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 15_000 });
  return page.evaluate(() => {
    const w = window as unknown as Fenetre;
    return { image: w.__image, depart: w.__depart };
  });
}

test("un aller-retour par la planche retrouve la scene en pause, sans la recreer", async ({ page }) => {
  test.setTimeout(150_000);
  await ouvrirSurLaScene(page);
  await page.evaluate(() => {
    const w = window as unknown as Fenetre;
    w.__scene0 = w.__nahualR3f;
    w.__toile0 = document.querySelector("[data-direction] canvas");
  });
  await allerSurLaPlanche(page);
  // En pause sous la planche : elle ne dessine plus rien.
  const avant = await page.evaluate(() => (window as unknown as Fenetre).__nahualR3f?.gl.info.render.frame);
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => (window as unknown as Fenetre).__nahualR3f?.gl.info.render.frame)).toBe(avant);
  await revenirALaScene(page);
  const retour = await page.evaluate(() => {
    const w = window as unknown as Fenetre;
    return { scene: w.__nahualR3f === w.__scene0, toile: document.querySelector("[data-direction] canvas") === w.__toile0 };
  });
  expect(retour, "la scene et sa toile au retour sont celles du depart").toEqual({ scene: true, toile: true });
});

test("au retour, la planche part des que la scene a rendu, sans ecran fige", async ({ page }) => {
  test.setTimeout(150_000);
  await ouvrirSurLaScene(page);
  await allerSurLaPlanche(page);
  await page.waitForTimeout(1500);
  const { image, depart } = await revenirALaScene(page);
  expect(image, "la scene a rendu").toBeDefined();
  expect(depart, "la planche est partie").toBeDefined();
  expect(depart!, `premiere image a ${image} ms, depart a ${depart} ms`).toBeGreaterThanOrEqual(image!);
  expect(depart! - image!, `premiere image a ${image} ms, depart a ${depart} ms`).toBeLessThan(500);
});

test.describe("au telephone, processeur ralenti quatre fois", () => {
  const { defaultBrowserType: _navigateur, ...pixel7 } = devices["Pixel 7"];
  test.use(pixel7);

  test("la scene en pause perdue sous la planche se recree au retour, et la planche attend sa premiere image", async ({ page }) => {
    test.setTimeout(240_000);
    await ouvrirSurLaScene(page);
    await allerSurLaPlanche(page);
    // Le navigateur reprend le contexte de la scene en pause (la memoire d'un
    // telephone) : le retour doit la recreer, pas garder une toile morte.
    await page.evaluate(() => {
      const toile = document.querySelector<HTMLCanvasElement>("[data-direction] canvas");
      toile?.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    await page.waitForTimeout(1500);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const { image, depart } = await revenirALaScene(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    expect(image, "la scene a rendu : son contexte n'est pas reste perdu").toBeDefined();
    expect(depart!, `premiere image a ${image} ms, depart a ${depart} ms`).toBeGreaterThanOrEqual(image!);
  });
});
