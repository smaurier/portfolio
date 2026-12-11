import { expect, test } from "@playwright/test";

/**
 * LE TEMOIN DE XOLOTL NE FAIT PAS SAUTER LA PAGE (11/12, DA-xol, oracle de
 * cause). L'image longue de l'apparition (30 a 85 ms, a +65-110 ms, cf
 * xolotl-apparition.spec) ne venait pas de la scene : un dessin d'avance du
 * chien, puis de TOUT ce que la scene cache, ne la changeait pas. Elle
 * disparaissait quand le message du pied de page ne recevait pas
 * l'evenement (3 passages sur 3), et encore quand il s'affichait hors du
 * flux (3 sur 3) : en s'inserant, il changeait la hauteur de la page au
 * moment ou le chien entre. L'oracle : la page garde sa hauteur, et le
 * message est bien la (sinon le test passerait a vide).
 */
test.use({ viewport: { width: 1280, height: 800 } });

test("le message du temoin apparait sans changer la hauteur de la page", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    const w = window as unknown as { __hauteurAvant?: number };
    window.addEventListener("nahual-xolotl-appearing", (e) => {
      if ((e as CustomEvent<{ visible: boolean }>).detail?.visible === false) return;
      w.__hauteurAvant = document.documentElement.scrollHeight;
    });
  });
  await page.goto("/fr/memoire?veille=off&xolotl=1");
  await page.waitForFunction(() => (window as unknown as { __hauteurAvant?: number }).__hauteurAvant !== undefined, null, { timeout: 120_000 });
  const message = page.locator(".xolotlWitnessMessage a");
  await expect(message).toBeVisible({ timeout: 5_000 });
  const { avant, apres } = await page.evaluate(() => ({
    avant: (window as unknown as { __hauteurAvant: number }).__hauteurAvant,
    apres: document.documentElement.scrollHeight,
  }));
  expect(apres, `hauteur de la page avant le message ${avant} px, apres ${apres} px`).toBe(avant);
});
