import { test, expect } from "@playwright/test";

/**
 * LA FIN D'UNE ETUDE DE PROJET (28/12, issue #275).
 *
 * 1. Chaque etude mene a son propre site ou depot. L'adresse se choisissait
 *    par une cascade (Nuada, sinon KleyFrance, sinon Synapse) : l'etude du
 *    Radar envoyait sur le depot de Synapse. Vu rouge sur la prod le 28/12.
 * 2. On revient aux projets en bas de l'etude, pas seulement en haut.
 */
const ATTENDU = {
  nuada: "https://nuada-audit.com",
  kleyfrance: "https://kleyfrance.fr/",
  synapse: "https://github.com/smaurier/claude-synapse",
  radar: "https://github.com/smaurier/radar-signaux",
} as const;

for (const [projet, url] of Object.entries(ATTENDU)) {
  test(`/fr/projets/${projet} : le bouton mene a son adresse, et le retour aux projets est aussi en bas`, async ({ page }) => {
    await page.goto(`/fr/projets/${projet}`);
    const page_ = page.locator(".projetDetailPage");
    await expect(page_.locator("a.ctaButton")).toHaveAttribute("href", url);
    const retours = page_.getByRole("link", { name: /Retour aux projets/ });
    await expect(retours).toHaveCount(2);
  });
}
