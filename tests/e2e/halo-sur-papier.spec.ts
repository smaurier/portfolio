import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LE HALO DU PASSAGE NE BRULE PAS LE PAPIER (11/12, F4c du backlog).
 *
 * F4c (07/12) : « sur mobile en face jour, un eclat passager jaune pale,
 * bosselé comme un nuage, occupe le ciel du Sud pendant 1 a 2 s, et pas a
 * chaque visite ». Identifie le 11/12 en le masquant seul sur la scene :
 * c'est le halo du passage du colibri (huitzilin-birds, lib/passage-colibri),
 * une texture de fumee orange (#ff7a2a) en fusion ADDITIVE. La mesure du
 * 07/12 l'avait ecarte sur sa couleur ; or un orange AJOUTE a un papier creme
 * sature vers le jaune pale. « Pas a chaque visite » : le passage part 4 s
 * apres l'arrivee, seulement si le visiteur n'a pas deja defile.
 *
 * L'intention du 13/09 (sud-sky-bodies) disait deja : « le halo reste
 * additif (invisible sur le papier, c'est voulu) ». Il ne l'etait pas.
 *
 * L'oracle prouve d'abord qu'il voit le halo (la nuit, il brille), puis
 * qu'il n'en reste rien sur le papier pendant le meme passage.
 */
test.use({ ...devices["Pixel 7"] });

async function plusFortHalo(page: Page, face: "dark" | "light"): Promise<number> {
  await page.addInitScript((f) => {
    try {
      localStorage.setItem("nahual-theme", f);
      localStorage.setItem("nahual-sound-choice", "off");
      localStorage.setItem("nahual-sound-muted", "1");
    } catch {}
    const cible = new EventTarget();
    (window as unknown as { __scenes: unknown[] }).__scenes = [];
    cible.addEventListener("observe", (e) => {
      const o = (e as CustomEvent).detail as { isScene?: boolean };
      if (o && o.isScene) (window as unknown as { __scenes: unknown[] }).__scenes.push(o);
    });
    (window as unknown as { __THREE_DEVTOOLS__: EventTarget }).__THREE_DEVTOOLS__ = cible;
  }, face);
  await page.goto("/fr/projets?shaders-prod&veille=off");
  const porte = page.getByRole("button", { name: "Entrer", exact: true });
  await porte.waitFor({ state: "visible", timeout: 60_000 }).catch(() => {});
  await porte.click({ timeout: 2_000 }).catch(() => {});
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });

  // Le passage part 4 s apres l'arrivee et dure quelques secondes : on releve
  // l'opacite visible la plus forte des halos du passage pendant 12 s.
  let max = 0;
  for (let i = 0; i < 48; i++) {
    const v = await page.evaluate(() => {
      let m = 0;
      type O = { isSprite?: boolean; visible: boolean; material: { color?: { getHexString(): string }; opacity: number; visible: boolean; blending: number }; parent: O | null };
      for (const s of (window as unknown as { __scenes: { traverse(f: (o: O) => void): void }[] }).__scenes)
        s.traverse((o) => {
          if (!o.isSprite || o.material.color?.getHexString() !== "ff7a2a") return;
          for (let q: O | null = o; q; q = q.parent) if (!q.visible) return;
          if (o.material.visible && o.material.opacity > m) m = o.material.opacity;
        });
      return m;
    });
    if (v > max) max = v;
    await page.waitForTimeout(250);
  }
  return max;
}

test("le halo du passage brille la nuit et ne se pose pas sur le papier", async ({ browser }) => {
  test.setTimeout(240_000);
  const nuit = await browser.newContext({ ...devices["Pixel 7"] });
  const maxNuit = await plusFortHalo(await nuit.newPage(), "dark");
  await nuit.close();
  expect(maxNuit, "la nuit, le halo du passage se voit (sinon l'oracle ne prouve rien)").toBeGreaterThan(0.5);

  const jour = await browser.newContext({ ...devices["Pixel 7"] });
  const maxJour = await plusFortHalo(await jour.newPage(), "light");
  await jour.close();
  expect(maxJour, "sur le papier, il ne reste rien du halo additif").toBeLessThan(0.02);
});
