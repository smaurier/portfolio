import { expect, test } from "@playwright/test";

/**
 * LE RETOUR D'UN VISITEUR CONNU : DIRE DEPUIS QUAND (13/12, O3,
 * lib/depuis-quand). Sur l'accueil, la bulle de reprise proposait seulement
 * « Reprendre où tu étais » ; elle dit maintenant depuis quand, et ou. La
 * derniere visite est posee a la main dans le stockage, comme le site
 * l'ecrit lui-meme au fil du defilement.
 */
for (const { langue, accueil, chemin, phrase } of [
  { langue: "fr", accueil: "/fr", chemin: "/fr/memoire", phrase: "Il y a 3 jours, tu marchais au Nord." },
  { langue: "es", accueil: "/es", chemin: "/es/memoria", phrase: "Hace 3 días, caminabas por el Norte." },
]) {
  test(`la bulle de reprise dit depuis quand et ou (${langue})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript((c) => {
      try {
        localStorage.setItem("nahual-last-visit-v2", JSON.stringify({ path: c, t: 0.4, at: Date.now() - 3 * 24 * 3600 * 1000 }));
      } catch {}
    }, chemin);
    await page.goto(`${accueil}?veille=off`);
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
    const bulle = page.getByRole("status").filter({ has: page.getByRole("button", { name: /Reprendre|Retomar/ }) });
    await expect(bulle).toBeVisible({ timeout: 10_000 });
    await expect(bulle).toContainText(phrase);
  });
}
