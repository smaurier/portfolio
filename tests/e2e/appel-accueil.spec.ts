import { test, expect } from "@playwright/test";

/**
 * L'APPEL DE L'ACCUEIL MENE AUX REALISATIONS (10/12, E12, choix de Sylvain : A).
 *
 * « Decouvrir mon travail » menait aux Services ; Claire (recrutement) et
 * Patrick (gerant de PME) attendaient des realisations. La ligne du dessus
 * dit deja le metier : l'appel montre la preuve. Les Services restent a un
 * geste (le menu, la rose).
 */
for (const [langue, appel, projets] of [
  ["fr", "Voir mes réalisations", "Projets"],
  ["en", "See my projects", "Projects"],
  ["es", "Ver mis proyectos", "Proyectos"],
] as const) {
  test(`${langue} : « ${appel} » mene a la page ${projets}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/${langue}?shaders-prod&veille=off`);
    await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
    const versProjets = await page.locator("header nav").getByRole("link", { name: projets, exact: true }).getAttribute("href");
    const lien = page.getByRole("link", { name: appel, exact: true });
    await expect(lien).toBeVisible();
    expect(await lien.getAttribute("href")).toBe(versProjets);
  });
}
