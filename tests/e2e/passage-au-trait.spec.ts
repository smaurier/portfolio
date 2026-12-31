import { expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * DE LA SCENE A LA PLANCHE PAR LE TRAIT (30/12/2026). Sylvain : “la 3D qui se
 * deferait aux lignes de la 3d qui se poserait en 2d et ces memes lignes qui
 * feraient une transition organique vers le style codex”. Au choix de la
 * planche, la scene rend une fois ses passes ; le trait du pinceau (C) en est
 * tire ; la couleur se retire le long des fibres, le trait monte, puis
 * l'encre le boit et la planche apparait. Dans les deux faces.
 * docs/da/transitions-couches-etat-de-l-art.md, sections 2 bis et 6.
 */

const crans = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio");

async function ouvrirSurLaScene(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForFunction(() => document.documentElement.dataset.foyer === "done", null, { timeout: 90_000 });
  await page.waitForTimeout(2000);
}

/** Ce que le passage montre : ses phases dans l'ordre, et si son trait est la. */
async function suivreLePassage(page: Page, nom: "traits" | "traits-retour" = "traits") {
  return page.evaluate(async (n) => {
    const phases: string[] = [];
    let trait = "";
    let vu = false;
    const debut = performance.now();
    while (performance.now() - debut < 15000) {
      const p = document.querySelector<HTMLElement>(`[data-bascule="${n}"]`);
      if (p) {
        vu = true;
        const phase = p.dataset.phase ?? "";
        if (phase && phases[phases.length - 1] !== phase) phases.push(phase);
        trait = p.dataset.trait ?? trait;
      } else if (vu) break;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return { vu, phases, trait };
  }, nom);
}

for (const face of ["light", "dark"] as const) {
  test.describe(`face ${face === "light" ? "claire" : "obscure"}`, () => {
    test.use({ colorScheme: face });

    test("de la scene a la planche : la couleur se retire, le trait monte, l'encre le boit", async ({ page }) => {
      test.setTimeout(150_000);
      await ouvrirSurLaScene(page);
      const suivi = suivreLePassage(page);
      await crans(page).nth(1).click();
      const { vu, phases, trait } = await suivi;
      expect(vu, "le passage est la").toBe(true);
      expect(trait, "le trait du pinceau a ete tire de la scene").toBe("pret");
      expect(phases.filter((p) => p !== "attente"), "ses phases, dans l'ordre").toEqual(["retrait", "trait", "encre"]);
      await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 5_000 });
      await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible();
    });

    test("de la planche a la scene : l'encre se retire, le trait de la 3D se dessine, la couleur revient", async ({ page }) => {
      test.setTimeout(150_000);
      await ouvrirSurLaScene(page);
      await crans(page).nth(1).click();
      await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
      await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 10_000 });
      await page.waitForTimeout(1500);
      const suivi = suivreLePassage(page, "traits-retour");
      await crans(page).nth(0).click();
      const { vu, phases, trait } = await suivi;
      expect(vu, "le retour est la").toBe(true);
      expect(trait, "le trait du pinceau a ete tire de la scene revenue").toBe("pret");
      expect(phases.filter((p) => p !== "attente"), "ses phases, dans l'ordre").toEqual(["encre", "trait", "retrait"]);
      await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 5_000 });
      await expect(page.locator("[data-direction]")).toBeVisible();
    });

    test("du texte a la scene : la page devient papier, puis la couleur de la scene revient", async ({ page }) => {
      test.setTimeout(150_000);
      await ouvrirSurLaScene(page);
      await crans(page).nth(2).click();
      await expect(page.locator("body")).toHaveClass(/reading-mode/);
      await page.waitForTimeout(1500);
      const suivi = suivreLePassage(page, "traits-retour");
      await crans(page).nth(0).click();
      await expect(page.locator('[data-bascule="papier"]')).toBeAttached({ timeout: 5_000 });
      const { vu, phases, trait } = await suivi;
      expect(vu, "le retour est la").toBe(true);
      expect(trait, "le trait a ete tente sur la scene revenue").not.toBe("");
      expect(phases.filter((p) => p !== "attente"), "ses phases, dans l'ordre").toEqual(["trait", "retrait"]);
      await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 8_000 });
      await expect(page.locator("[data-direction] canvas")).toBeVisible();
    });
  });
}
