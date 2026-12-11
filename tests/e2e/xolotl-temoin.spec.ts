import { expect, test } from "@playwright/test";
import { composer, parseCouleurCss, ratioDeContraste, type Rgb } from "../../src/lib/contraste-wcag";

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

/**
 * LE TEMOIN SE LIT (11/12, PE-pan). Il n'existe qu'apres le passage du
 * chien : aucun balayage ne l'avait jamais mesure. Un violet melange a une
 * creme transparente, sous une opacite de bloc de 0,85 : 3,57:1 la nuit,
 * 2,05:1 en face jour. Le meme piege que l'annee mexica le 13/09 (une
 * opacite de bloc delave ses enfants). On compose comme le navigateur :
 * l'opacite de chaque ancetre, puis les fonds du pied de page sur la page.
 */
for (const theme of ["dark", "light"] as const) {
  test(`le message du temoin se lit, face ${theme}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript((t) => {
      try {
        localStorage.setItem("nahual-theme", t);
      } catch {}
    }, theme);
    await page.goto("/fr/memoire?veille=off&xolotl=1");
    const lien = page.locator('.xolotlWitnessMessage[data-visible="true"] a');
    await expect(lien).toBeVisible({ timeout: 120_000 });
    const { couleur, opacite, fonds } = await lien.evaluate((el) => {
      let op = 1;
      for (let e: Element | null = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
      const f: string[] = [];
      for (let e: Element | null = el.parentElement; e; e = e.parentElement) f.push(getComputedStyle(e).backgroundColor);
      return { couleur: getComputedStyle(el).color, opacite: op, fonds: f.reverse() };
    });
    let fond: Rgb = [255, 255, 255];
    for (const c of fonds) fond = composer(parseCouleurCss(c), fond);
    const [r, g, b, a] = parseCouleurCss(couleur);
    const ratio = ratioDeContraste(composer([r, g, b, a * opacite], fond), fond);
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });
}
