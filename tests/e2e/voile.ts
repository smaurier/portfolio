import type { Page } from "@playwright/test";

/**
 * PASSER LE VOILE COMME UN VISITEUR (23/12, issue #267). Depuis que le voile
 * isole la page (`inert` sur le reste tant que le foyer n'est pas allume),
 * un test qui agit sur la page doit d'abord franchir la porte : attendre
 * `data-foyer="done"`, en cliquant « Entrer en silence » si elle s'offre.
 */
export async function passerLeVoile(page: Page): Promise<void> {
  for (let i = 0; i < 180; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Enter in silence|^Entrar en silencio|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}
