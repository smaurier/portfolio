import { test, expect } from "@playwright/test";

/**
 * TOUT LE CERF EN PELAGE, LES BOIS COMPRIS (11/12, sonde de l'audit).
 *
 * L2 (08/12, choix de Sylvain sur planche) : le cerf passe de la
 * metallicite 0,4 de l'export a 0 (lib/cerf-pelage). Sonde du 11/12 : les
 * bois (Stag_Horns) etaient restes a 0,4. Ils partagent leur matiere avec
 * une maille skinnee, et stag-model la clone pour eux AVANT de poser le
 * pelage : le clone gardait le metal.
 *
 * L'oracle lit chaque maille du cerf sur la scene du Centre et verifie
 * d'abord qu'il voit les bois (sinon il ne prouverait rien).
 */
test.use({ viewport: { width: 1280, height: 800 } });

test("aucune maille du cerf n'est en metal, les bois compris", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    try {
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
  });
  await page.goto("/fr?shaders-prod&veille=off");
  const porte = page.getByRole("button", { name: "Entrer", exact: true });
  await porte.waitFor({ state: "visible", timeout: 60_000 }).catch(() => {});
  await porte.click({ timeout: 2_000 }).catch(() => {});
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 120_000 });

  const mailles = await page.evaluate(() => {
    type M = { name: string; metalness?: number; visible: boolean };
    type O = { name: string; isMesh?: boolean; visible: boolean; parent: O | null; material?: M | M[] };
    const out: { nom: string; metal: number }[] = [];
    for (const s of (window as unknown as { __scenes: { traverse(f: (o: O) => void): void }[] }).__scenes)
      s.traverse((o) => {
        if (!o.isMesh || !/^Stag/.test(o.name) || !o.material) return;
        // Visible seulement : la coque de glace de l'Est (frost-world) clone
        // aussi les mailles du cerf, en glace, et dort cachee ailleurs.
        for (let q: O | null = o; q; q = q.parent) if (!q.visible) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material])
          if (m.visible && typeof m.metalness === "number") out.push({ nom: o.name, metal: m.metalness });
      });
    return out;
  });

  expect(mailles.some((m) => m.nom === "Stag_Horns"), "les bois sont bien dans la scene").toBe(true);
  expect(mailles.filter((m) => m.metal > 0.01), "aucune maille du cerf en metal").toEqual([]);
});
