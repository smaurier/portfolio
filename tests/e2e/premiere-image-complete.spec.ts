import { test, expect, devices } from "@playwright/test";

/**
 * LA PREMIERE IMAGE APRES LE VOILE EST COMPLETE (21/12, harnais ligne 5).
 *
 * Sylvain : « tous les elements sur chaque scene n'arrivent pas au meme
 * moment ». Mesure du 21/12 (planche `Downloads/nahual-arrivee-2112`) : au
 * telephone, processeur bride, le voile s'ouvrait sur 68 objets encore
 * retenus par la chauffe (couche froide), soit quatre secondes de noir, puis
 * le monde revenait objet par objet. Cause : le voile croyait un verrou
 * pose par un secours compte en millisecondes, alors que la chauffe compte
 * en images ; a trois images par seconde, le secours gagnait.
 *
 * L'oracle : au moment ou `data-loaded` se pose, puis un peu apres, aucun
 * objet dessinable et visible dans le monde n'est sur la couche froide.
 * Telephone (Pixel 7) et processeur divise par six, sinon la course ne se
 * voit pas sur un poste de developpement.
 */
const { defaultBrowserType: _ignore, ...PIXEL_7 } = devices["Pixel 7"];
test.use({ ...PIXEL_7 });

const COUCHE_FROIDE = 0x80000000;

for (const chemin of ["/fr/services", "/fr"]) {
  test(`${chemin} : a l'ouverture du voile, rien de visible n'attend sa chauffe`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.addInitScript((froide: number) => {
      type Noeud = { visible: boolean; parent: Noeud | null };
      type Objet = Noeud & { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean; layers: { mask: number } };
      const w = window as unknown as { __nahualR3f?: { scene: { traverse: (f: (o: Objet) => void) => void } }; __retenus?: { ouverture: number; apres: number } };
      const compter = () => {
        const scene = w.__nahualR3f?.scene;
        if (!scene) return -1;
        let n = 0;
        scene.traverse((o) => {
          if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
          for (let p: Noeud | null = o; p; p = p.parent) if (!p.visible) return;
          if (o.layers.mask >>> 0 === froide) n += 1;
        });
        return n;
      };
      let ouvertA = 0;
      const boucle = () => {
        const ouvert = document.documentElement?.getAttribute("data-loaded") === "true";
        if (ouvert && !w.__retenus) {
          ouvertA = performance.now();
          w.__retenus = { ouverture: compter(), apres: -1 };
        }
        if (w.__retenus && w.__retenus.apres < 0 && performance.now() - ouvertA > 600) {
          w.__retenus.apres = compter();
          return;
        }
        requestAnimationFrame(boucle);
      };
      requestAnimationFrame(boucle);
    }, COUCHE_FROIDE);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await page.goto(chemin + "?shaders-prod&veille=off");
    await page.waitForFunction(() => {
      const r = (window as unknown as { __retenus?: { apres: number } }).__retenus;
      return !!r && r.apres >= 0;
    }, null, { timeout: 200_000 });
    const retenus = await page.evaluate(() => (window as unknown as { __retenus: { ouverture: number; apres: number } }).__retenus);
    expect(retenus.ouverture, "la scene est montee au moment du voile").toBeGreaterThanOrEqual(0);
    expect(retenus, "objets visibles encore sur la couche froide").toEqual({ ouverture: 0, apres: 0 });
  });
}
